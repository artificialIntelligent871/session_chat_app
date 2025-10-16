import React, { useState, useEffect, useRef } from "react";
import { AttachFile, Message } from "../common/icon";
import {
  applyOpacityToColor,
  getContrastingTextColor,
} from "../common/colorUtils";
import "./chat.css";

type MessageType = {
  id: string;
  text: string;
  sender: string;
  time: string;
  profileImageUrl?: string;
  senderName: string;
};

type ChatMessageProps = {
  isSessionActive: boolean;
  displayName: string;
  bgColor?: string;
  textColor: string;
  userId: string;
  messages?: MessageType[];
  onSendMessage?: (message: string) => void;
  onAttachFile?: () => void;
};

const ChatMessage = ({
  isSessionActive,
  bgColor,
  textColor,
  displayName,
  userId, // ✅ Get userId
  messages = [],
  onSendMessage,
  onAttachFile,
}: ChatMessageProps) => {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojis = [
    "😀",
    "😁",
    "😂",
    "🤣",
    "😊",
    "😍",
    "😘",
    "😎",
    "😢",
    "😭",
    "😡",
    "😱",
    "👍",
    "🙏",
    "👏",
    "💯",
    "🔥",
    "🎉",
    "🥳",
    "🤔",
    "🙌",
    "😇",
    "😴",
    "🤗",
    "😷",
    "🤒",
    "🤕",
    "🤤",
    "😵",
    "🤯",
    "😬",
    "😳",
    "🙄",
    "😶",
    "😐",
    "😔",
    "🤫",
    "😪",
    "🥺",
    "🤩",
    "😏",
    "😈",
    "👻",
    "💀",
    "👽",
    "🤖",
    "👋",
    "✌️",
    "👌",
    "👊",
    "💪",
    "🧠",
    "💋",
    "💔",
    "❤️",
    "🧡",
    "💛",
    "💚",
    "💙",
    "💜",
    "🤎",
    "🖤",
  ];
  const handleEmojiClick = (emoji: string) => {
    setNewMessage((prev) => prev + emoji);
    setShowEmojiPicker(false); // Close after selecting
  };
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (newMessage.trim() !== "") {
      onSendMessage?.(newMessage);
      setNewMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  if (!isSessionActive) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "calc(100vh - 215px)",
          textAlign: "center",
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
          <strong>{displayName}</strong>, please{" "}
          <span style={{ color: "#22c55e", fontWeight: "bold" }}>
            start the session
          </span>{" "}
          to continue chatting.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "100%",
        position: "relative",
      }}
    >
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          backgroundColor: bgColor,
          padding: 6,
        }}
      >
        {messages.length > 0 ? (
          messages.map((msg) => {
            const isSender = msg.sender === userId;

            return (
              <div
                key={msg.id}
                className={`message-bubble-container ${
                  isSender ? "align-right" : "align-left"
                }`}
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: isSender ? "flex-end" : "flex-start",
                  marginBottom: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: isSender ? "row-reverse" : "row",
                    gap: "8px",
                    maxWidth: "100%",
                  }}
                >
                  {msg.profileImageUrl ? (
                    <img
                      src={msg.profileImageUrl}
                      alt="Profile"
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        marginTop: "20px",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        backgroundColor: !isSender
                          ? applyOpacityToColor(textColor, 0.1)
                          : textColor,
                        color: !isSender
                          ? textColor
                          : getContrastingTextColor(textColor || ""),
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "bold",
                        fontSize: "14px",
                        marginTop: "20px",
                        textTransform: "uppercase",
                      }}
                    >
                      {msg?.senderName?.charAt(0) || "?"}
                    </div>
                  )}
                  <div
                    className="message-bubble"
                    style={
                      {
                        maxWidth: "90%",
                        backgroundColor: isSender
                          ? applyOpacityToColor(textColor, 0.1)
                          : textColor,
                        color: isSender
                          ? textColor
                          : getContrastingTextColor(textColor || ""),
                        padding: "8px 12px",
                        borderRadius: "16px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                        position: "relative",
                        wordBreak: "break-word",
                        whiteSpace: "normal",
                        "--bubble-arrow": isSender
                          ? applyOpacityToColor(textColor, 0.1)
                          : textColor,
                      } as React.CSSProperties
                    }
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "10px",
                      }}
                    >
                      <p
                        style={{
                          fontSize: "10px",
                          fontWeight: "bold",
                        }}
                      >
                        {msg?.senderName}
                      </p>
                      <p
                        style={{
                          fontSize: "11px",
                          alignSelf: "flex-end",
                          opacity: 0.6,
                        }}
                      >
                        {msg.time}
                      </p>
                    </div>
                    <div>{msg.text}</div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-center text-gray-500">
            Chat content will appear here...
          </p>
        )}
        <div ref={messagesEndRef}></div>
      </div>

      {/* Input */}
      <div style={{ width: "99%", padding: "5px", display: "flex" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            width: "95%",
            border: "1px solid #ccc",
            borderRadius: "25px",
            padding: "2px 15px",
            backgroundColor: "#fff",
          }}
        >
          <div
            onClick={onAttachFile}
            style={{
              cursor: "pointer",
              padding: "0px",
              color: textColor,
              display: "flex",
              alignItems: "center",
            }}
          >
            <AttachFile />
          </div>

          <div
            onClick={() => setShowEmojiPicker((prev) => !prev)}
            style={{
              cursor: "pointer",
              padding: "0px",
              marginLeft: "5px",
              color: textColor,
              display: "flex",
              alignItems: "center",
              fontSize: "16px",
            }}
          >
            😊
          </div>

          <input
            type="text"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              background: "transparent",
              color: textColor,
              fontSize: "14px",
              padding: "6px",
            }}
          />
        </div>

        <div
          onClick={handleSend}
          style={{
            marginLeft: "5px",
            cursor: "pointer",
            padding: "4px 10px",
            color: textColor,
            display: "flex",
            alignItems: "center",
          }}
        >
          <Message width={40} height={30} fill="currentColor" />
        </div>
      </div>
      {showEmojiPicker && (
        <div
          className="emoji-picker"
          style={{
            position: "absolute",
            width: "300px",
            bottom: "70px",
            left: "10px",
            background: "#fff",
            border: "1px solid #ccc",
            borderRadius: "8px",
            padding: "8px",
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
            zIndex: 10,
          }}
        >
          {emojis.map((emoji) => (
            <button
              key={emoji}
              style={{
                fontSize: "22px",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "4px",
              }}
              onClick={() => handleEmojiClick(emoji)}
              type="button"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
