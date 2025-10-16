import { useEffect, useState } from "react";
import { ChatUI } from "./chatComponent/ChatUi";
import { Login } from "./chatComponent/Login";
import "./App.css";

function App() {
  const [user, setUser] = useState<Member | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>("chat");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const contactList = [
    {
      userId: "3f827e74-5bc3-4b50-8f8b-bd53c526c84a",
      entId: "4e19be65-7c80-4af9-bb66-50c907d82a8f",
      userPrefixId: null,
      localityId: null,
      designationId: null,
      userFirstName: "ADMIN",
      userLastName: "",
      userMobileNumber: "9725163588",
      userEmail: "jay@userex.in",
      userAddress: "",
      aboutMe: null,
      userRd1: null,
      userRd2: null,
      userRd3: null,
      userRd4: null,
      emergencyContactName: "",
      emergencyContactNumber: "",
      isSuperAdmin: true,
      status: 1,
      designation: null,
      profileImage: null,
    },
    {
      userId: "ddeb7b28-9065-42d0-940c-fe67d2a71bf2",
      entId: "4e19be65-7c80-4af9-bb66-50c907d82a8f",
      userPrefixId: "3c18fb92-24f6-4f38-8a1f-10f599f8fb25",
      localityId: "0fd62e8b-0587-4403-a2d3-6f521e712774",
      designationId: "43566da9-769b-45b4-be17-eb66017caaf4",
      userFirstName: "Barsu",
      userLastName: "",
      userMobileNumber: "9876543210",
      userEmail: "barsu@gmail.com",
      userAddress: "Nimakana,Manijanaga",
      aboutMe: "...........",
      userRd1: null,
      userRd2: null,
      userRd3: null,
      userRd4: null,
      emergencyContactName: "Barsu",
      emergencyContactNumber: "7896541230",
      isSuperAdmin: false,
      status: 1,
      designationName: "TEST DEPT",
      departmentId: "a6d383ab-cf6b-4e13-abbc-b5680f5234ae",
      departmentName: " TEST DEPT",
      localityName: "Vadodara",
      zipcode: "390001",
      cityId: "4ed8a019-5ab7-435a-ad15-8c971e72e4e8",
      cityName: "Vadodara",
      profileImage: null,
    },
    {
      userId: "daa070d7-def3-43ac-bf95-cb3dc7b0ffb7",
      entId: "4e19be65-7c80-4af9-bb66-50c907d82a8f",
      userPrefixId: null,
      localityId: "3515000c-14ea-477e-bbb4-efa6f2fd7b4f",
      designationId: "1592de3b-0144-4e2c-aa1e-791c708e093d",
      userFirstName: "Pritesh",
      userLastName: "Pri",
      userMobileNumber: "7600204057",
      userEmail: "support@userex.in",
      userAddress: "",
      aboutMe: null,
      userRd1: null,
      userRd2: null,
      userRd3: null,
      userRd4: null,
      emergencyContactName: "",
      emergencyContactNumber: "",
      isSuperAdmin: false,
      status: 1,
      designationName: "Test Designation k",
      departmentId: "64a556cd-3203-4362-8fa1-027409067a5c",
      departmentName: " TEST DEPT 1",
      localityName: "Gota",
      zipcode: "382470",
      cityId: "A33B512B-89D3-489E-AEDA-92B4C375267D",
      cityName: "Ahmedabad",
      profileImage: null,
    },
  ];
  const userDetails = {
    userId: "ddeb7b28-9065-42d0-940c-fe67d2a71bf2",
    entId: "4e19be65-7c80-4af9-bb66-50c907d82a8f",
    userPrefixId: "3c18fb92-24f6-4f38-8a1f-10f599f8fb25",
    localityId: "0fd62e8b-0587-4403-a2d3-6f521e712774",
    designationId: "43566da9-769b-45b4-be17-eb66017caaf4",
    userFirstName: "Barsu",
    userLastName: "",
    userMobileNumber: "9876543210",
    userEmail: "barsu@gmail.com",
    userAddress: "Nimakana,Manijanaga",
    aboutMe: "...........",
    userRd1: null,
    userRd2: null,
    userRd3: null,
    userRd4: null,
    emergencyContactName: "Barsu",
    emergencyContactNumber: "7896541230",
    isSuperAdmin: false,
    status: 1,
    designationName: "TEST DEPT",
    departmentId: "a6d383ab-cf6b-4e13-abbc-b5680f5234ae",
    departmentName: " TEST DEPT",
    localityName: "Vadodara",
    zipcode: "390001",
    cityId: "4ed8a019-5ab7-435a-ad15-8c971e72e4e8",
    cityName: "Vadodara",
    profileImage: null,
  };
  useEffect(() => {
    const stored = localStorage.getItem("userDetails");
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleLogin = (userData: Member) => {
    setUser(userData);
    localStorage.setItem("userDetails", JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setActiveMenu(null);
    localStorage.removeItem("userDetails");
  };

  if (!userDetails) {
    return <Login onLogin={handleLogin} />;
  }

  const menuItems = [
    {
      id: "chat",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z"
          />
        </svg>
      ),
      label: "Chat",
      active: activeMenu === "chat",
    },
  ];

  return (
    <div className="app-container">
      <div className={`sidebar ${sidebarCollapsed ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-header-inner">
            {!sidebarCollapsed && (
              <div className="logo">
                <div className="logo-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-white"
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z"
                    />
                  </svg>
                </div>
                <h1 className="logo-title">ChatApp</h1>
              </div>
            )}
            <button
              className="toggle-button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              {sidebarCollapsed ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="menu">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`menu-item ${item.active ? "active" : ""}`}
              onClick={() => setActiveMenu(item.id)}
            >
              {item.icon}
              {!sidebarCollapsed && <span>{item.label}</span>}
            </button>
          ))}
        </div>

        <div className="user-profile">
          <div className={`user-info ${sidebarCollapsed ? "centered" : ""}`}>
            <img src={user?.image} alt={user?.name} className="user-avatar" />
            {!sidebarCollapsed && (
              <div className="user-details">
                <p className="user-name">{user?.name}</p>
              </div>
            )}
          </div>
          {!sidebarCollapsed && (
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      </div>

      <div className="main-content">
        <header className="header">
          <div className="header-inner">
            <div>
              <h2 className="header-title">{activeMenu || "Dashboard"}</h2>
              <p className="header-description">
                {activeMenu === "chat" && "Connect and communicate with others"}
                {activeMenu === "profile" && "Manage your profile settings"}
                {activeMenu === "settings" && "Configure your preferences"}
              </p>
            </div>
            <div className="status-section">
              <div className="status-indicator">
                <div className="status-dot"></div>
              </div>
              <img
                src={user?.image}
                alt={user?.name}
                className="status-avatar"
              />
            </div>
          </div>
        </header>
        <main className="main">
          {activeMenu === "chat" && (
            <>
              {contactList.length > 0 && (
                <ChatUI
                  userId={"ddeb7b28-9065-42d0-940c-fe67d2a71bf2"}
                  user={userDetails}
                  sidebarPosition="left"
                  bgColor="#fff"
                  primaryColor="#000706ff"
                  fontFamily="sans-serif"
                  contacts={contactList}
                  accessKey={"x8o&qvwSiCR$j#zUZgbr"}
                  formatOfContact={{
                    id: "userId",
                    firstName: "userFirstName",
                    lastName: "userLastName",
                    contactNo: "userMobileNumber",
                    image: "",
                  }}
                  enterpriseId="73a6e6db-5804-4d6c-b140-132cfbfd4e2a"
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
