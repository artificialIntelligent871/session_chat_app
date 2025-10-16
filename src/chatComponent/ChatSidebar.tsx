import React, { useState, useEffect } from "react";
import {
  applyOpacityToColor,
  getContrastingTextColor,
} from "../common/colorUtils";
import { CreateGroupIcon } from "../common/icon";
import { CreateOrEditGroupSidebar } from "./CreateOrEditGroupSidebar";
import {
  listenMessages,
  listenToGroups,
  markMessagesAsSeen,
} from "../common/firebaseUtils";

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  chats: contactChats,
  onChatSelect,
  bgColor,
  textColor,
  activeSessions,
  user,
  enterpriseId,
}) => {
  const [groupChats, setGroupChats] = useState<Chat[]>([]);
  const [activeTab, setActiveTab] = useState<"contact" | "group">("contact");
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [showGroupSidebar, setShowGroupSidebar] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Chat | null>(null);
  const [lastMessages, setLastMessages] = useState<Record<string, string>>({});
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!enterpriseId || !user) return;

    const unsubscribe = listenToGroups(enterpriseId, (groups) => {
      const userGroups: Group[] = groups.filter((group) => {
        const memberIds = group.members
          ? Array.isArray(group.members)
            ? group.members.map((m) => m.id)
            : Object.keys(group.members)
          : [];
        return memberIds.includes(user?.id);
      });
      setGroupChats(userGroups as Chat[]);
    });

    return () => unsubscribe();
  }, [enterpriseId, user]);

  useEffect(() => {
    if (!enterpriseId || !user) return;

    const unsubscribes: (() => void)[] = [];
    Object.entries(activeSessions).forEach(
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      ([sessionId, sessionData]: [string, Session]) => {
        const messagePath = `${enterpriseId}/messages/${sessionId}`;

        const unsubscribe = listenMessages(messagePath, (messages) => {
          // Last message
          if (messages.length > 0) {
            setLastMessages((prev) => ({
              ...prev,
              [sessionId]: messages[messages.length - 1].text,
            }));
          }

          // Unread count
          const unread = messages.filter(
            (msg) => msg.senderId !== user.id && msg.seen?.[user.id!] === false
          ).length;

          setUnreadCounts((prev) => ({
            ...prev,
            [sessionId]: unread,
          }));

          // Mark as seen if this chat is selected
          if (selectedChat) {
            const selectedSessionEntry = Object.entries(activeSessions).find(
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              ([sid, s]: [string, Session]) =>
                s.targetId === selectedChat.id && s.active
            );
            const selectedSessionId = selectedSessionEntry
              ? selectedSessionEntry[0]
              : null;
            if (selectedSessionId === sessionId) {
              markMessagesAsSeen(sessionId, user.id!, messages || []);
            }
          }
        });

        unsubscribes.push(unsubscribe);
      }
    );

    return () => unsubscribes.forEach((unsub) => unsub());
  }, [enterpriseId, activeSessions, user, selectedChat]);

  const chatsToDisplay = activeTab === "contact" ? contactChats : groupChats;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [messageUnsubscribe, setMessageUnsubscribe] = useState<
    (() => void) | null
  >(null);

  const handleChatClick = (chat: Chat) => {
    setSelectedChat(chat);
    onChatSelect?.(chat);
  };

  useEffect(() => {
    return () => {
      if (messageUnsubscribe) {
        messageUnsubscribe();
      }
    };
  }, [messageUnsubscribe]);
  const handleCreateGroupClick = () => {
    setShowGroupSidebar(true);
    setEditingGroup(null);
  };

  return (
    <div
      className="chat-sidebar"
      style={{
        backgroundColor: bgColor,
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{ position: "sticky", top: 0, zIndex: 2, background: bgColor }}
      >
        <div className="user-profile-header">
          <div className="user-profile-left">
            {user?.image ? (
              <img
                src={user?.image}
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
                {user?.name?.charAt(0).toUpperCase() || "?"}
              </div>
            )}
          </div>
          <div className="user-profile-right">
            <div className="user-info">
              <div
                style={{
                  fontWeight: "bold",
                  fontSize: "16px",
                  color: textColor,
                }}
              >
                {user?.name}
              </div>
              <span className="user-phone">
                {user?.contactNo ? `+91 ${user.contactNo}` : ""}
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <div
            className="chat-switch-tabs"
            style={{
              backgroundColor: applyOpacityToColor(textColor || "", 0.2),
            }}
          >
            {["contact", "group"].map((tab) => (
              <button
                key={tab}
                className={`switch-tab-button ${
                  activeTab === tab ? "active" : ""
                }`}
                style={{
                  backgroundColor: activeTab === tab ? textColor : undefined,
                  color:
                    activeTab === tab
                      ? getContrastingTextColor("textColor")
                      : textColor,
                }}
                onClick={() => setActiveTab(tab as "contact" | "group")}
              >
                {tab.toUpperCase()}
              </button>
            ))}
          </div>

          {activeTab === "group" && (
            <button
              onClick={handleCreateGroupClick}
              style={{
                backgroundColor: textColor,
                color: getContrastingTextColor(textColor || ""),
                border: "none",
                borderRadius: "50%",
                width: "40px",
                height: "40px",
                fontSize: "22px",
                fontWeight: "bold",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                cursor: "pointer",
                padding: "17px 7px",
              }}
              aria-label="Create New Group"
            >
              <CreateGroupIcon width={20} height={20} fill="currentColor" />
            </button>
          )}
        </div>
      </div>
      <div className="chat-list">
        {chatsToDisplay?.map((chat) => {
          const sessionEntry = Object.entries(
            activeSessions as Record<string, Session>
          ).find(([, s]) => s.targetId === chat.id && s.active);
          const sessionId = sessionEntry ? sessionEntry[0] : null;

          const session =
            chat.type === "group"
              ? Object.values(activeSessions).find(
                  (s) =>
                    s.type === "group" &&
                    s.members &&
                    Object.keys(s.members).includes(user?.id || "") &&
                    s.active &&
                    Object.values(activeSessions).find(
                      (s) => s.targetId === chat.id && s.active
                    )
                )
              : Object.values(activeSessions).find(
                  (s) => s.targetId === chat.id && s.active
                );

          return (
            <div
              key={chat.id}
              className="chat-list-item"
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px",
                borderRadius: "8px",
                backgroundColor:
                  hoveredId === chat.id
                    ? applyOpacityToColor(textColor || "", 0.2)
                    : "",
                cursor: "pointer",
                justifyContent: "space-between",
              }}
              onMouseEnter={() => setHoveredId(chat.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {session && (
                <span
                  style={{
                    position: "absolute",
                    left: 8,
                    top: 8,
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    background: "#22c55e",
                    border: "2px solid #fff",
                    boxShadow: "0 0 2px #22c55e",
                    zIndex: 2,
                  }}
                  title="Session Active"
                />
              )}
              <div
                onClick={() => handleChatClick(chat)}
                style={{ display: "flex", alignItems: "center", flex: 1 }}
              >
                <div className="chat-profile-img-container">
                  {chat.type === "group" ? (
                    chat.image ? (
                      <img
                        src={chat.image}
                        alt="Group"
                        className="chat-profile-img"
                      />
                    ) : Array?.isArray(chat.members) && chat.members.length ? (
                      <div
                        className="group-profile-stacked"
                        style={{
                          position: "relative",
                          width: `${
                            Math.min(chat.members.length, 3) * 12 + 30
                          }px`,
                          height: "32px",
                        }}
                      >
                        {chat.members.slice(0, 3).map((member, index) => (
                          <img
                            key={member.id}
                            src={member.image}
                            alt={member.name}
                            className={`group-img stacked-img img${index + 1}`}
                          />
                        ))}
                      </div>
                    ) : (
                      <div
                        style={{
                          width: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          background: "#ccc",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          fontSize: "14px",
                        }}
                      >
                        {chat.name?.charAt(0).toUpperCase() || "?"}
                      </div>
                    )
                  ) : chat.image ? (
                    <img
                      src={chat.image}
                      alt="Profile"
                      className="chat-profile-img"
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
                      {chat.name?.charAt(0).toUpperCase() || "?"}
                    </div>
                  )}
                </div>
                <div className="chat-content" style={{ marginLeft: 10 }}>
                  <div className="chat-name" style={{ color: textColor }}>
                    {chat.name}
                  </div>
                  {chat.type === "group" ? (
                    <div className="chat-preview">Welcome to the group</div>
                  ) : (
                    <div
                      className="chat-preview"
                      style={{ width: "200px", overflow: "hidden" }}
                    >
                      {lastMessages[sessionId || 0]
                        ? lastMessages[sessionId || 0]
                        : "No messages yet"}
                    </div>
                  )}
                </div>
                {unreadCounts[sessionId || 0] > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      right: 16,
                      top: 16,
                      background: "#ef4444",
                      color: "#fff",
                      borderRadius: "50%",
                      minWidth: 22,
                      height: 22,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      fontWeight: "bold",
                      zIndex: 1,
                    }}
                  >
                    {unreadCounts[sessionId || 0]}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {showGroupSidebar && user && (
          <CreateOrEditGroupSidebar
            allContacts={contactChats}
            currentUser={user as Chat}
            groupToEdit={editingGroup}
            isOpen={showGroupSidebar}
            bgColor={bgColor}
            textColor={textColor}
            onClose={() => setShowGroupSidebar(false)}
            onGroupCreatedOrUpdated={(updatedGroup) => {
              setShowGroupSidebar(false);
              setSelectedChat(updatedGroup);
              onChatSelect?.(updatedGroup);
            }}
          />
        )}
      </div>
    </div>
  );
};
