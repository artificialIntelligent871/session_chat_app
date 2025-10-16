interface Message {
  sender: "user" | "agent";
  text: string;
  time: string;
  seen: {
    [userId: string]: boolean;
  };
  senderId: string;
  senderName: string;
  profileImageUrl: string;
  id: string;
}

interface Member {
  id: string;
  name?: string;
  image?: string;
  contactNo?: string;
  isAdmin?: boolean;
  type?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string | number;
  [key: string]: unknown | string | boolean | number | null;
}

interface Chat {
  id: string;
  name: string;
  lastMessage?: string;
  time?: string;
  createdAt?: string;
  createdBy?: string;
  typing?: boolean;
  unread?: boolean;
  isAdmin?: boolean;
  type: string;
  contactNo?: string;
  image?: string;
  updatedAt?: string | number;
  messages?: Message[];
  members:
    | Member[]
    | Record<string, boolean>
    | Record<string, { isAdmin: boolean }>;
  [key: string]: unknown | string | boolean | number | null;
}

interface ChatUIProps {
  userId: string;
  sidebarPosition?: "left" | "right";
  bgColor?: string;
  primaryColor?: string;
  accessKey: string;
  fontFamily?: string;
  enterpriseId?: string;
  setUser?: () => void;
  user?: UserData | null;
  contacts?: UserData | UserData[] | null;
  formatOfContact: {
    id?: string;
    firstName?: string;
    lastName?: string;
    contactNo?: string;
    image?: string;
  };
}

interface UserData {
  [key: string]: unknown | string | boolean | number | null;
}

interface ChatSession {
  active: boolean;
  members: {
    [userId: string]: boolean;
  };
  startTime: number;
  targetId: string;
  type: string;
  userId: string;
}

interface ChatSessions {
  [sessionId: string]: ChatSession;
}

interface ChatWindowProps {
  selectedChat: Chat | null;
  bgColor?: string;
  allContacts: Chat[];
  onUpdateChat?: (updatedChat: Chat) => void;
  userId: string;
  textColor: string;
  enterpriseId: string;
  activeSessions: ChatSessions;
  user?: Member;
}

interface ChatSidebarProps {
  chats?: Chat[];
  onChatSelect?: (chat: Chat) => void;
  bgColor?: string;
  textColor?: string;
  enterpriseId?: string;
  onCreateGroup?: () => void;
  setUser?: () => void;
  user?: Member;
  activeSessions: Record<
    string,
    {
      targetId: string;
      active: boolean;
      type?: string;
      members?: Record<string, Member>;
      [key: string]: unknown;
    }
  >;
}
interface Group {
  id: string;
  name: string;
  image?: string;
  type: string;
  members:
    | Record<string, { isAdmin: boolean }>
    | Record<string, boolean>
    | Member[];
  createdBy?: string;
  createdAt?: string;
  updatedAt?: number;
}
interface CreateGroupSidebarProps {
  allContacts?: Chat[];
  currentUser: Chat | null;
  groupToEdit?: Chat | null;
  onClose: () => void;
  onGroupCreatedOrUpdated: (updatedGroup: Chat) => void;
  bgColor?: string;
  textColor?: string;
  enterpriseId?: string;
  isOpen: boolean;
}

interface Session {
  targetId: string;
  active: boolean;
  type?: string;
  members?: Record<string, Member>;
  [key: string]: unknown;
}
