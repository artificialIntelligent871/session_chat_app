import React, { useState, useEffect } from "react";
import { CrossIcon } from "../common/icon";
import {
  applyOpacityToColor,
  getContrastingTextColor,
} from "../common/colorUtils";
import {
  createOrUpdateGroup,
  deleteGroup,
  listenToGroup,
} from "../common/firebaseUtils";
export const CreateOrEditGroupSidebar: React.FC<CreateGroupSidebarProps> = ({
  allContacts,
  currentUser,
  groupToEdit,
  onClose,
  onGroupCreatedOrUpdated,
  bgColor,
  textColor,
  isOpen,
  enterpriseId,
}) => {
  const [groupName, setGroupName] = useState("");
  const [groupImage, setGroupImage] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [membersData, setMembersData] = useState<Member[]>([]);

  const isEditMode = !!groupToEdit;
  useEffect(() => {
    console.log("currentUser in useEffect:", currentUser);
  }, [currentUser]);
  const currentUserIsAdmin = membersData.some(
    (m) => m.id === currentUser?.id && m.isAdmin
  );

  const currentUserCanEdit = !isEditMode || currentUserIsAdmin;
  console.log(currentUserCanEdit, "<====currentUserCanEdit");

  const toggleMemberSelection = (memberId: string) => {
    if (!currentUserCanEdit || memberId === currentUser?.id) return;

    if (selectedMembers.includes(memberId)) {
      setSelectedMembers((prev) => prev.filter((id) => id !== memberId));
      setMembersData((prev) => prev.filter((m) => m.id !== memberId));
    } else {
      const contactToAdd = allContacts?.find((c) => c.id === memberId);
      if (contactToAdd) {
        setSelectedMembers((prev) => [...prev, memberId]);
        setMembersData((prev) => [
          ...prev,
          { ...contactToAdd, isAdmin: false },
        ]);
      }
    }
  };

  const toggleAdminStatus = (memberId: string) => {
    if (!currentUserCanEdit) return;

    setMembersData((prev) =>
      prev.map((m) => {
        if (m.id === memberId) {
          if (m.id === currentUser?.id && m.isAdmin) return m;
          return { ...m, isAdmin: !m.isAdmin };
        }
        return m;
      })
    );
  };

  useEffect(() => {
    if (!groupToEdit) {
      setGroupName("");
      setGroupImage("");
      if (currentUser) {
        setMembersData([{ ...currentUser, isAdmin: true }]);
        if (currentUser.id) {
          setSelectedMembers([currentUser.id]);
        }
      } else {
        setMembersData([]);
        setSelectedMembers([]);
      }
      return;
    }
    const unsubscribe = listenToGroup(
      enterpriseId!,
      groupToEdit?.id || "",
      (groupData) => {
        if (groupData) {
          setGroupName((groupData.name as string) || "");
          setGroupImage((groupData.image as string) || "");
          const members = groupData.members
            ? Object.entries(groupData.members).map(([id, val]) => ({
                id,
                isAdmin: !!val.isAdmin || false,
              }))
            : [];
          setMembersData(members);
          setSelectedMembers(members.map((m) => m.id));
        }
      }
    );

    return () => unsubscribe();
  }, [groupToEdit, currentUser, enterpriseId]);

  const handleSubmit = async () => {
    if (!groupName.trim()) {
      alert("Please enter a group name");
      return;
    }
    if (selectedMembers.length < 2) {
      alert("Please select at least 2 members (including yourself)");
      return;
    }

    const finalMembers = membersData.filter((m) =>
      selectedMembers.includes(m.id || "")
    );
    if (!finalMembers.some((m) => m.isAdmin)) {
      const idx = finalMembers.findIndex((m) => m.id === currentUser?.id);
      if (idx !== -1) finalMembers[idx].isAdmin = true;
    }

    const membersObj: Record<string, { isAdmin: boolean }> = {};
    finalMembers.forEach((m) => {
      if (m.id) membersObj[m.id] = { isAdmin: !!m.isAdmin };
    });

    try {
      const updatedGroup = await createOrUpdateGroup(groupToEdit?.id || null, {
        name: groupName.trim(),
        type: "group",
        image: groupImage,
        members: membersObj,
        createdBy: groupToEdit?.createdBy || currentUser?.id,
        createdAt: groupToEdit?.createdAt || String(Date.now()),
        id: "",
      });
      onGroupCreatedOrUpdated(updatedGroup);
      onClose();
    } catch (error) {
      console.error("Error saving group:", error);
      alert("Failed to save group. Please try again.");
    }
  };
  const handleDeleteGroup = async () => {
    if (!groupToEdit?.id) return;
    const confirmed = window.confirm(
      "Are you sure you want to delete this group?"
    );
    if (!confirmed) return;

    try {
      await deleteGroup(enterpriseId!, groupToEdit.id);
      onClose();
      window.location.reload();
    } catch (error) {
      console.error("Error deleting group:", error);
      alert("Failed to delete group. Please try again.");
    }
  };
  return (
    <>
      {isOpen && <div onClick={onClose} />}

      <div
        style={{
          backgroundColor: bgColor,
          color: textColor,
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
        }}
        className="group-drawer"
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "15px 0px",
          }}
        >
          <h3>{groupToEdit ? "Edit Group" : "Create New Group"}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="button-chat"
            style={{
              background: "transparent",
              border: "none",
              fontSize: "24px",
              cursor: "pointer",
              color: "black",
              outline: "none",
              padding: "0px",
            }}
          >
            <CrossIcon width={22} height={22} fill="currentColor" />
          </button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Group Name"
            style={{
              flex: 1,
              fontSize: "16px",
              padding: "8px",
              backgroundColor: "transparent",
              color: textColor,
              border: `2px solid ${textColor}`,
              borderRadius: "7px",
            }}
          />
        </div>

        <div style={{ flex: 1, overflowY: "auto", paddingRight: "4px" }}>
          <h4 style={{ marginBottom: "10px" }}>Add Members</h4>
          {currentUser && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                opacity: 0.6,
                marginBottom: "12px",
              }}
            >
              {currentUser.image ? (
                <img
                  src={currentUser.image}
                  alt="User"
                  className="user-avatar"
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "10px",
                    objectFit: "cover",
                    backgroundColor: applyOpacityToColor(textColor || "", 0.2),
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: "#ccc",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    fontSize: "22px",
                    color: "#fff",
                    fontWeight: "bold",
                  }}
                >
                  {currentUser.name?.charAt(0).toUpperCase() || "?"}
                </div>
              )}
              <div style={{ marginLeft: "10px" }}>
                <div>{currentUser.name} (You)</div>
                <small>+91 {currentUser.contactNo}</small>
              </div>
              <span
                style={{
                  marginLeft: "auto",
                  fontSize: "12px",
                  backgroundColor: applyOpacityToColor("green", 0.1),
                  color: "green",
                  padding: "2px 6px",
                  borderRadius: "4px",
                  fontWeight: "bold",
                }}
              >
                Admin
              </span>
            </div>
          )}

          {allContacts
            ?.filter((c) => c.id !== currentUser?.id)
            .map((contact) => {
              const isSelected = selectedMembers?.includes(contact?.id || "");
              const member = membersData?.find((m) => m.id === contact?.id);
              const isAdmin = member?.isAdmin || false;

              return (
                <div
                  key={contact.id}
                  onClick={() =>
                    currentUserCanEdit &&
                    toggleMemberSelection(contact?.id || "")
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px",
                    borderRadius: "6px",
                    marginBottom: "8px",
                    cursor: currentUserCanEdit ? "pointer" : "default",
                    backgroundColor: isSelected
                      ? applyOpacityToColor(textColor || "", 0.2)
                      : "transparent",
                    opacity: isSelected || currentUserCanEdit ? 1 : 0.6,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    {contact?.image ? (
                      <img
                        src={contact?.image}
                        alt="User"
                        className="user-avatar"
                        style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "10px",
                          objectFit: "cover",
                          backgroundColor: applyOpacityToColor(
                            textColor || "",
                            0.2
                          ),
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "50%",
                          background: "#ccc",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          fontSize: "22px",
                          color: "#fff",
                          fontWeight: "bold",
                        }}
                      >
                        {contact?.name?.charAt(0).toUpperCase() || "?"}
                      </div>
                    )}
                    <div>
                      <div>{contact.name}</div>
                      <small>+91 {contact.contactNo}</small>
                    </div>
                  </div>

                  {currentUserCanEdit && isSelected && (
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isAdmin}
                        disabled={contact.id === currentUser?.id}
                        onChange={() => toggleAdminStatus(contact?.id || "")}
                      />
                      {isAdmin && (
                        <span
                          style={{
                            fontSize: "12px",
                            backgroundColor: applyOpacityToColor("green", 0.1),
                            color: "green",
                            padding: "2px 6px",
                            borderRadius: "4px",
                            fontWeight: "bold",
                          }}
                        >
                          Admin
                        </span>
                      )}
                    </label>
                  )}
                </div>
              );
            })}
        </div>

        {groupToEdit ? (
          currentUserIsAdmin && (
            <div
              style={{
                display: "flex",
                gap: "10px",
                marginTop: "auto",
                paddingTop: "10px",
                borderTop: `1px solid ${textColor}33`,
              }}
            >
              <button
                onClick={handleDeleteGroup}
                style={{
                  flex: 1,
                  padding: "10px",
                  backgroundColor: "#dc3545",
                  color: getContrastingTextColor(textColor || ""),
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Delete Group
              </button>

              <button
                onClick={handleSubmit}
                style={{
                  flex: 1,
                  padding: "10px",
                  backgroundColor: textColor,
                  color: getContrastingTextColor(textColor || ""),
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Update Group
              </button>
            </div>
          )
        ) : (
          <div
            style={{
              display: "flex",
              gap: "10px",
              marginTop: "auto",
              paddingTop: "10px",
              borderTop: `1px solid ${textColor}33`,
            }}
          >
            <button
              onClick={onClose}
              style={{
                flex: 1,
                padding: "10px",
                backgroundColor: applyOpacityToColor(textColor || "", 0.2),
                border: `1px solid ${textColor}`,
                color: textColor,
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              style={{
                flex: 1,
                padding: "10px",
                backgroundColor: textColor,
                color: getContrastingTextColor(textColor || ""),
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Create Group
            </button>
          </div>
        )}
      </div>
    </>
  );
};
