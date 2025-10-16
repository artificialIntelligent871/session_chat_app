import { useState, useEffect } from "react";
import { ChatSidebar } from "./ChatSidebar";
import { ChatWindow } from "./ChatWindow";
import {
  checkEnterpriseAccess,
  // checkEnterpriseAccess,
  createUser,
  formatUserByMap,
  loginToFirebase,
} from "../common/firebaseUtils";
import { off, onValue, ref } from "firebase/database";
import { db } from "../../firebase";
import "./chat.css";

export const ChatUI = ({
  userId,
  sidebarPosition = "left",
  bgColor = "#fff",
  primaryColor = "#00897B",
  fontFamily = "sans-serif",
  accessKey,
  user,
  contacts,
  formatOfContact,
  enterpriseId,
}: ChatUIProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [activeSessions, setActiveSessions] = useState({});

  const formattedUser = formatUserByMap(user ?? {}, formatOfContact);

  const filteredContacts = Array.isArray(contacts)
    ? contacts.filter(
        (contact: Record<string, unknown>) =>
          contact[formatOfContact.id!] !== userId
      )
    : [];

  const formattedAllContacts = filteredContacts.map((contact) =>
    formatUserByMap(contact, formatOfContact)
  );

  console.log(formattedAllContacts, "<==formattedAllContacts");

  const [allChats, setAllChats] = useState<Chat[]>(
    formattedAllContacts as Chat[]
  );
  useEffect(() => {
    if (!enterpriseId || !userId) return;

    const sessionsRef = ref(db, `${enterpriseId}/user_sessions/${userId}`);
    onValue(sessionsRef, (snapshot) => {
      const data = snapshot.val() || {};
      setActiveSessions(data);
    });

    return () => off(sessionsRef);
  }, [userId]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  useEffect(() => {
    const checkAccessAndCreateUser = async () => {
      try {
        setIsLoading(true);

        const accessData = await checkEnterpriseAccess(accessKey);

        const enterpriseId = accessData?.data?.enterpriseId || "";
        localStorage.setItem("enterpriseId", enterpriseId);

        if (!accessData.success || accessData.data?.expired) {
          setErrorMessage(
            accessData.data?.expired
              ? "Subscription expired, please renew your subscription"
              : accessData.message || "Access denied"
          );
          setHasAccess(false);
          return;
        }

        setHasAccess(true);
        setErrorMessage(null);

        if (userId && enterpriseId) {
          const userData = await createUser(
            userId,
            enterpriseId,
            String(formattedUser?.name ?? ""),
            String(formattedUser?.contactNo || "")
          );
          const firebaseToken = userData?.data?.token;

          if (firebaseToken) {
            await loginToFirebase(firebaseToken);
          } else {
            throw new Error("Firebase token not received from user creation");
          }
        }
      } catch {
        setErrorMessage("Error occurred");
      } finally {
        setIsLoading(false);
      }
    };

    if (accessKey) checkAccessAndCreateUser();
    else {
      setErrorMessage("Access key is required");
      setIsLoading(false);
    }
  }, [accessKey, userId, user, formattedUser?.name, formattedUser?.contactNo]);

  const handleChatSelect = (chat: Chat) => {
    console.log(chat, "<====chat");

    setSelectedChat(chat);
  };

  const handleUpdateChat = (updatedChat: Chat) => {
    console.log(updatedChat, "<==updatedChat");

    setAllChats((prev) =>
      prev.map((c) => (c.id === updatedChat.id ? updatedChat : c))
    );
    if (selectedChat?.id === updatedChat.id) {
      setSelectedChat(updatedChat);
    }
  };
  console.log(selectedChat, "<selectedChatselectedChats");

  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "400px",
          fontFamily: fontFamily,
        }}
      >
        <div>Verifying access...</div>
      </div>
    );
  }
  if (!hasAccess) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
          fontFamily: fontFamily,
          padding: "20px",
        }}
      >
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            padding: "40px 30px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
            textAlign: "center",
            maxWidth: "400px",
            width: "100%",
            border: "1px solid #e1e5e9",
          }}
        >
          <div
            style={{
              width: "60px",
              height: "60px",
              background: "linear-gradient(135deg, #ff6b6b, #ee5a6f)",
              borderRadius: "50%",
              margin: "0 auto 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              color: "white",
            }}
          >
            🚫
          </div>
          <h3
            style={{
              color: "#2d3748",
              fontSize: "24px",
              fontWeight: "600",
              margin: "0 0 12px 0",
            }}
          >
            Access Denied
          </h3>
          <p
            style={{
              color: "#4a5568",
              fontSize: "16px",
              lineHeight: "1.5",
              margin: "0 0 24px 0",
            }}
          >
            {errorMessage}
          </p>
          <div
            style={{
              padding: "12px 24px",
              background: "#fff5f5",
              border: "1px solid #fed7d7",
              borderRadius: "8px",
              color: "#c53030",
              fontSize: "14px",
            }}
          >
            Please contact your administrator for assistance
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`chat-ui ${sidebarPosition === "right" ? "reverse" : ""}`}
      style={{ fontFamily }}
    >
      <div className="chat-sidebar-wrapper">
        <ChatSidebar
          chats={allChats as Chat[]}
          onChatSelect={handleChatSelect}
          bgColor={bgColor}
          textColor={primaryColor}
          activeSessions={activeSessions}
          user={formattedUser as Member}
          enterpriseId={enterpriseId}
        />
      </div>

      <div className="chat-window-wrapper">
        <ChatWindow
          selectedChat={selectedChat}
          bgColor={bgColor}
          textColor={primaryColor}
          allContacts={allChats.filter((c) => c.type === "contact")}
          onUpdateChat={handleUpdateChat}
          userId={userId}
          activeSessions={activeSessions as ChatSessions}
          user={formattedUser as Member}
          enterpriseId={enterpriseId || ""}
        />
      </div>
    </div>
  );
};
