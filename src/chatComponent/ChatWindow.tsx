import React, { useRef, useEffect, useState } from "react";
import { applyOpacityToColor } from "../common/colorUtils";
import ChatMessage from "./ChatMessage";
import { CreateOrEditGroupSidebar } from "./CreateOrEditGroupSidebar";
import {
  endSession,
  generateSessionId,
  listenGroupMembers,
  listenMessages,
  listenSession,
  sendMessage,
  startSession,
} from "../common/firebaseUtils";

export const ChatWindow: React.FC<ChatWindowProps> = ({
  selectedChat,
  bgColor,
  textColor,
  allContacts,
  onUpdateChat,
  userId,
  activeSessions,
  user,
  enterpriseId,
}) => {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showEditSidebar, setShowEditSidebar] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [groupMembers, setGroupMembers] = useState<Member[] | null>(null);
  // const [sessionInfo, setSessionInfo] = useState<any>(null);

  // console.log(activeSessions, "<==activeSessions");

  const session = selectedChat
    ? // eslint-disable-next-line @typescript-eslint/no-unused-vars
      Object.entries(activeSessions).find(([_, s]) => {
        if (selectedChat.type === "group") {
          return (
            s.type === "group" &&
            s.members &&
            Object.keys(s.members).includes(userId) &&
            s.active &&
            selectedChat.id === s.targetId
          );
        } else {
          return s.targetId === selectedChat.id && s.active;
        }
      })
    : null;

  const newSessionId = session ? session[0] : null;
  const sessionInfo = session ? session[1] : null;
  const newIsSessionActive = !!sessionInfo?.active;
  useEffect(() => {
    if (newSessionId) setSessionId(newSessionId);
  }, [newSessionId]);
  let messagePath: string | null = null;
  let sessionPath: string | null = null;

  if (newSessionId && enterpriseId) {
    messagePath = `${enterpriseId}/messages/${newSessionId}`;
    sessionPath = `${enterpriseId}/user_sessions/${userId}/${newSessionId}`;
  }

  const currentMemberInGroup = groupMembers?.find((m) => m.id === userId);
  const isAdmin =
    selectedChat?.type === "group" && currentMemberInGroup?.isAdmin === true;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!selectedChat || selectedChat.type !== "group") {
      setGroupMembers(null);
      return;
    }
    return listenGroupMembers(selectedChat?.id, setGroupMembers);
  }, [selectedChat]);

  useEffect(() => {
    if (!sessionPath) return;
    return listenSession(sessionPath, (session) => {
      setIsSessionActive(!!session?.active);
      if (!session?.active) {
        setMessages([]);
        setSessionId(null);
      }
    });
  }, [sessionPath]);

  useEffect(() => {
    if (!messagePath || !isSessionActive) {
      setMessages([]);
      return;
    }
    return listenMessages(messagePath, (msgs) => {
      setMessages(msgs);
    });
  }, [messagePath, isSessionActive]);

  const handleStartSession = async () => {
    if (!selectedChat) return;
    const sessionType = selectedChat.type === "group" ? "group" : "private";
    const newSessionId = generateSessionId();
    let membersObj: Record<string, { isAdmin: boolean }> = {};

    if (sessionType === "group" && groupMembers) {
      membersObj = {};
      groupMembers.forEach((m) => {
        if (m.id) membersObj[m.id] = { isAdmin: !!m.isAdmin };
      });
    }

    await startSession(
      newSessionId,
      userId,
      sessionType,
      selectedChat.id,
      membersObj
    );
    setSessionId(newSessionId);
  };
  const handleEndSession = async () => {
    if (!sessionId || !selectedChat) return;
    const sessionType = selectedChat.type === "group" ? "group" : "private";
    const targetId = selectedChat.id;
    let membersObj: Record<string, { isAdmin: boolean }> = {};

    if (sessionType === "group" && groupMembers) {
      membersObj = {};
      groupMembers.forEach((m) => {
        if (m.id) membersObj[m.id] = { isAdmin: !!m.isAdmin };
      });
    }

    await endSession(sessionId, userId, sessionType, targetId, membersObj);
    setMessages([]);
    setSessionId(null);
  };
  const handleSendMessage = (text: string) => {
    if (!messagePath || !isSessionActive) return;
    let participants: string[] = [];
    console.log({
      type: selectedChat?.type,
      groupMembers,
      selectedChat,
      userId,
      participants,
    });
    if (selectedChat?.type === "group" && groupMembers) {
      participants = groupMembers.map((m) => m.id);
    } else if (selectedChat?.type === "contact") {
      participants = [userId, selectedChat.id];
    }
    console.log(participants, "<==participants");

    sendMessage(messagePath, text, userId, user?.name || "", participants);
  };
  const showStartSession = !newIsSessionActive;
  const showEndSession = newIsSessionActive;

  if (!selectedChat) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "calc(100vh - 20px)",
          textAlign: "center",
          backgroundColor: bgColor,
        }}
      >
        <p
          style={{
            fontSize: "18px",
            color: "#555",
            maxWidth: "300px",
            lineHeight: "1.5",
          }}
        >
          Select a chat to start messaging.
        </p>
      </div>
    );
  }
  const memberNumbers =
    groupMembers
      ?.map((m) => m.contactNo)
      .filter(Boolean)
      .map((num) => `+91 ${num}`)
      .join(", ") || "";

  return (
    <div className="chat-window" style={{ backgroundColor: bgColor }}>
      <div
        className="chat-header"
        style={{
          backgroundColor: applyOpacityToColor(textColor, 0.2),
          color: textColor,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 16px",
          borderBottom: `1px solid ${applyOpacityToColor(textColor, 0.4)}`,
        }}
      >
        <div className="chat-header-profile">
          <div className="chat-user-info" style={{ color: textColor }}>
            <h2
              className="chat-user-name"
              style={{
                cursor: selectedChat.type === "group" ? "pointer" : "default",
                marginBottom: "10px",
              }}
              onClick={() => {
                if (selectedChat.type === "group") {
                  setShowEditSidebar(true);
                }
              }}
            >
              {selectedChat.name}
            </h2>
            {selectedChat.type === "group" ? (
              <h4 className="chat-user-mobile" style={{ lineHeight: "20px" }}>
                {memberNumbers}
              </h4>
            ) : selectedChat.contactNo ? (
              <h4 className="chat-user-mobile">{`+91 ${selectedChat.contactNo}`}</h4>
            ) : null}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {(selectedChat.type === "group" ? isAdmin : true) &&
            (showEndSession ? (
              <button
                onClick={handleEndSession}
                style={{
                  padding: "8px 14px",
                  border: "none",
                  borderRadius: "6px",
                  backgroundColor: "#ef4444",
                  color: "#fff",
                  fontWeight: "bold",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
              >
                End Session
              </button>
            ) : (
              showStartSession && (
                <button
                  onClick={handleStartSession}
                  style={{
                    padding: "8px 14px",
                    border: "none",
                    borderRadius: "6px",
                    backgroundColor: "#22c55e",
                    color: "#fff",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "14px",
                  }}
                >
                  Start Session
                </button>
              )
            ))}
        </div>
      </div>
      <div
        className="chat-messages"
        style={{ padding: 16, overflowY: "auto", height: "calc(100% - 80px)" }}
      >
        <ChatMessage
          userId={userId}
          bgColor={bgColor}
          textColor={textColor}
          isSessionActive={showEndSession}
          displayName={selectedChat.name || ""}
          messages={messages}
          onSendMessage={handleSendMessage}
          onAttachFile={() => {}}
        />
        <div ref={messagesEndRef} />

        {showEditSidebar && selectedChat.type === "group" && (
          <CreateOrEditGroupSidebar
            allContacts={allContacts}
            isOpen={showEditSidebar}
            currentUser={user as Chat}
            groupToEdit={selectedChat}
            onClose={() => setShowEditSidebar(false)}
            onGroupCreatedOrUpdated={(updatedGroup) => {
              onUpdateChat?.(updatedGroup);
              setShowEditSidebar(false);
            }}
            bgColor={bgColor}
            textColor={textColor}
            enterpriseId={enterpriseId}
          />
        )}
      </div>
    </div>
  );
};
