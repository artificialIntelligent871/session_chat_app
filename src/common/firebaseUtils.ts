import {
  get,
  off,
  onValue,
  push,
  ref,
  remove,
  update,
} from "firebase/database";
import { auth, db } from "../../firebase";
import {
  signInWithCustomToken,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

const enterpriseId = localStorage.getItem("enterpriseId");

// ============ TYPES ============

type AccessResponse = {
  success: boolean;
  status: number;
  message: string;
  data?: {
    status: boolean;
    message: string;
    expired: boolean;
    enterpriseId: string;
    enterpriseName: string;
    subscriptionId: string;
    planType: string;
    expiredAt: string;
  };
};

// ============ JWT ============
const decodeJwt = (token: string): Record<string, unknown> | null => {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch (e) {
    console.error("❌ Failed to decode token", e);
    return null;
  }
};

// ============ AUTH ============
export const loginToFirebase = async (
  firebaseToken: string
): Promise<string | null> => {
  try {
    const decoded = decodeJwt(firebaseToken);
    const newUid = (decoded?.["uid"] as string) || (decoded?.["sub"] as string);
    if (!newUid) throw new Error("UID not found in token");

    if (auth.currentUser) {
      const currentUid = auth.currentUser.uid;
      if (currentUid !== newUid) {
        await signOut(auth);
        await signInWithCustomToken(auth, firebaseToken);
      }
    } else {
      await signInWithCustomToken(auth, firebaseToken);
    }

    return new Promise((resolve) => {
      onAuthStateChanged(auth, (user) => {
        resolve(user ? user.uid : null);
      });
    });
  } catch (err) {
    console.error("❌ Firebase login failed", err);
    throw err;
  }
};

export const checkEnterpriseAccess = async (
  accessKey: string
): Promise<AccessResponse> => {
  const response = await fetch(
    "http://localhost:3002/enterprise/auth/check-access",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessKey }),
    }
  );

  return response.json();
};

export const createUser = async (
  userId: string,
  enterpriseId: string,
  username: string,
  usermobile: string
) => {
  const response = await fetch("http://localhost:3002/user/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      referenceId: userId,
      enterpriseId,
      username,
      usermobile,
    }),
  });

  return response.json();
};

export const logoutFromFirebase = async () => {
  try {
    await signOut(auth);
    localStorage.removeItem("userDetails");
  } catch (err) {
    console.error("❌ Logout failed", err);
  }
};

// ============ GROUPS ============
export const listenToGroups = (
  enterpriseId: string,
  callback: (groups: Group[]) => void
) => {
  const groupRef = ref(db, `${enterpriseId}/groups`);
  return onValue(groupRef, (snapshot) => {
    const data = snapshot.val() as Record<
      string,
      Omit<Group, "id" | "type">
    > | null;
    if (!data) {
      callback([]);
      return;
    }

    const allGroups: Group[] = Object.keys(data).map((key) => ({
      ...data[key],
      id: key,
      type: "group",
    }));

    callback(allGroups);
  });
};

export const listenToGroup = (
  enterpriseId: string,
  groupId: string,
  callback: (group: Group | null) => void
) => {
  const groupRef = ref(db, `${enterpriseId}/groups/${groupId}`);
  onValue(groupRef, (snapshot) => {
    const val = snapshot.val() as Group | null;
    callback(val);
  });
  return () => off(groupRef);
};

export const createOrUpdateGroup = async (
  groupId: string | null,
  groupData: Group
) => {
  const finalGroupId = groupId || push(ref(db, `groups`)).key;
  if (!finalGroupId) throw new Error("Unable to generate group ID");

  let membersObj: Record<string, { isAdmin: boolean }> = {};

  // if (Array.isArray(groupData.members)) {
  //   groupData.members.forEach((m) => {
  //     if (m.id) membersObj[m.id] = { isAdmin: true };
  //   });
  // } else if (groupData.members && typeof groupData.members === "object") {
  //   membersObj = groupData.members;
  // }
  if (
    groupData.members &&
    typeof groupData.members === "object" &&
    !Array.isArray(groupData.members)
  ) {
    membersObj = Object.entries(groupData.members).reduce<
      Record<string, { isAdmin: boolean }>
    >((acc, [key, value]) => {
      acc[key] =
        typeof value === "object" && "isAdmin" in value
          ? { isAdmin: !!value.isAdmin }
          : { isAdmin: !!value };
      return acc;
    }, {});
  } else if (groupData.members && typeof groupData.members === "object") {
    Object.entries(groupData.members).forEach(([key, value]) => {
      if (typeof value === "object" && value !== null && "isAdmin" in value) {
        membersObj[key] = { isAdmin: !!value.isAdmin };
      } else {
        membersObj[key] = { isAdmin: !!value };
      }
    });
  }

  const updatedGroup = {
    ...groupData,
    id: finalGroupId,
    members: membersObj,
    updatedAt: Date.now(),
  };

  await update(ref(db, `${enterpriseId}/groups/${finalGroupId}`), updatedGroup);
  return updatedGroup;
};
export const deleteGroup = async (enterpriseId: string, groupId: string) => {
  await remove(ref(db, `${enterpriseId}/groups/${groupId}`));
};

export const listenGroupMembers = (
  groupId: string,
  callback: (members: Member[]) => void
) => {
  const membersRef = ref(db, `${enterpriseId}/groups/${groupId}/members`);
  onValue(membersRef, (snapshot) => {
    const data = snapshot.val() as Record<string, { isAdmin?: boolean }> | null;
    const membersArray: Member[] = data
      ? Object.entries(data).map(([key, val]) => ({
          id: key,
          ...val,
        }))
      : [];
    callback(membersArray);
  });

  return () => off(membersRef);
};

// ============ MESSAGES ============
export const listenMessages = (
  path: string,
  callback: (messages: Message[]) => void
) => {
  const msgRef = ref(db, path);
  onValue(msgRef, (snapshot) => {
    const data = snapshot.val() as Record<string, Omit<Message, "id">> | null;
    const loadedMessages: Message[] = data
      ? Object.entries(data).map(([id, val]) => ({
          id,
          ...val,
        }))
      : [];
    callback(loadedMessages);
  });

  return () => off(msgRef);
};

export const listenSession = (
  path: string,
  callback: (session: Record<string, unknown> | null) => void
) => {
  const sessionRef = ref(db, path);
  onValue(sessionRef, (snapshot) => {
    callback(snapshot.val() as Record<string, unknown> | null);
  });
  return () => off(sessionRef);
};

// ============ SESSIONS ============
export const startSession = async (
  sessionId: string,
  userId: string,
  sessionType: "private" | "group",
  targetId?: string,
  members?: Record<string, { isAdmin: boolean }>
) => {
  if (!enterpriseId) throw new Error("enterpriseId not found");

  const membersObj: Record<string, boolean> = {};
  if (sessionType === "private" && targetId) {
    membersObj[userId] = true;
    membersObj[targetId] = true;
  } else if (sessionType === "group" && members) {
    Object.keys(members).forEach((id) => {
      membersObj[id] = true;
    });
  }

  const sessionDataUser = {
    type: sessionType,
    active: true,
    userId,
    targetId: targetId || null,
    startTime: Date.now(),
    members: membersObj,
  };

  const sessionDataTarget = {
    type: sessionType,
    active: true,
    userId: targetId || null,
    targetId: userId,
    startTime: Date.now(),
    members: membersObj,
  };

  const updates: Record<string, unknown> = {
    [`${enterpriseId}/user_sessions/${userId}/${sessionId}`]: sessionDataUser,
  };

  if (sessionType === "private" && targetId) {
    updates[`${enterpriseId}/user_sessions/${targetId}/${sessionId}`] =
      sessionDataTarget;
  }

  if (sessionType === "group" && members) {
    Object.keys(members).forEach((memberId) => {
      updates[`${enterpriseId}/user_sessions/${memberId}/${sessionId}`] = {
        type: sessionType,
        active: true,
        userId: memberId,
        targetId: targetId ?? null,
        startTime: Date.now(),
        members: membersObj,
      };
    });
  }

  updates[`${enterpriseId}/sessions/${sessionId}`] = { members: membersObj };

  await update(ref(db), updates);
};

export const endSession = async (
  sessionId: string,
  userId: string,
  sessionType: "private" | "group",
  targetId?: string,
  members?: Record<string, { isAdmin: boolean }>
) => {
  if (!enterpriseId) throw new Error("enterpriseId not found");

  const updates: Record<string, null> = {};

  if (sessionType === "private" && targetId) {
    updates[`${enterpriseId}/user_sessions/${userId}/${sessionId}`] = null;
    updates[`${enterpriseId}/user_sessions/${targetId}/${sessionId}`] = null;
  }

  if (sessionType === "group" && members) {
    Object.keys(members).forEach((memberId) => {
      updates[`${enterpriseId}/user_sessions/${memberId}/${sessionId}`] = null;
    });
  }

  updates[`${enterpriseId}/messages/${sessionId}`] = null;
  updates[`${enterpriseId}/sessions/${sessionId}`] = null;
  await update(ref(db), updates);
};

// ============ CHAT ============
export const sendMessage = (
  messagePath: string,
  text: string,
  userId: string,
  userName: string,
  participants: string[]
) => {
  const seen: Record<string, boolean> = {};
  participants.forEach((id) => {
    seen[id] = id === userId;
  });
  console.log(seen, "<==seen");

  const newMessage = {
    text,
    sender: userId,
    senderName: userName,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    seen,
  };

  push(ref(db, messagePath), newMessage);
};

export const fetchEntireDatabase = async () => {
  const snapshot = await get(ref(db, `/${enterpriseId}/sessions`));
  return snapshot.val() as Record<string, unknown> | null;
};

export const generateSessionId = (): string => {
  return Math.floor(10000000 + Math.random() * 90000000).toString();
};

export const markMessagesAsSeen = async (
  sessionId: string,
  userId: string,
  messages: Message[]
) => {
  const updates: Record<string, boolean> = {};

  messages.forEach((msg) => {
    if (msg.seen && msg.seen[userId] === false) {
      updates[`${sessionId}/${msg.id}/seen/${userId}`] = true;
    }
  });

  if (Object.keys(updates).length > 0) {
    await update(ref(db, `${enterpriseId}/messages`), updates);
  }
};

export const formatUserByMap = (
  rawUser: Record<string, unknown>,
  formatMap: Record<string, string>
) => {
  const formatted: Record<string, unknown> = {
    type: "contact",
    name: "",
  };

  Object.entries(formatMap).forEach(([targetKey, sourceKey]) => {
    formatted[targetKey] = rawUser?.[sourceKey] ?? "";
  });

  const firstName = formatted.firstName || "";
  const lastName = formatted.lastName || "";
  formatted.name = `${firstName} ${lastName}`.trim();

  return formatted;
};
