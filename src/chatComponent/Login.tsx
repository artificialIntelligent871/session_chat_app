import React, { useState } from "react";

const dummyUsers = [
  {
    id: "u101",
    name: "Emma Smith",
    username: "emma",
    password: "pass101",
    image:
      "https://media.istockphoto.com/id/1311084168/photo/overjoyed-pretty-asian-woman-look-at-camera-with-sincere-laughter.jpg?s=612x612&w=0&k=20&c=akS4eKR3suhoP9cuk7_7ZVZrLuMMG0IgOQvQ5JiRmAg=",
  },
  {
    id: "u102",
    name: "Liam Johnson",
    username: "liam",
    password: "pass102",
    image:
      "https://plus.unsplash.com/premium_photo-1672239496412-ab605befa53f?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8bWFsZXxlbnwwfHwwfHx8MA%3D%3D",
  },
  {
    id: "u103",
    name: "Olivia Brown",
    username: "olivia",
    password: "pass103",
    image:
      "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500",
  },
  {
    id: "u104",
    name: "Noah Davis",
    username: "noah",
    password: "pass104",
    image:
      "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?cs=srgb&dl=pexels-italo-melo-881954-2379004.jpg&fm=jpg",
  },
  {
    id: "u105",
    name: "Sophia Miller",
    username: "sophia",
    password: "pass105",
    image:
      "https://images.pexels.com/photos/1674752/pexels-photo-1674752.jpeg?cs=srgb&dl=pexels-tony-james-andersson-249384-1674752.jpg&fm=jpg",
  },
  {
    id: "u106",
    name: "James Wilson",
    username: "james",
    password: "pass106",
    image:
      "https://t3.ftcdn.net/jpg/06/99/46/60/360_F_699466075_DaPTBNlNQTOwwjkOiFEoOvzDV0ByXR9E.jpg",
  },
];

type User = {
  id: string;
  name: string;
  username: string;
  password: string;
  image: string;
};

export const Login: React.FC<{
  onLogin: (user: Omit<User, "password">) => void;
}> = ({ onLogin }) => {
  const [selectedUsername, setSelectedUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    const matched = dummyUsers.find(
      (u) => u.username === selectedUsername && u.password === password
    );
    if (matched) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password: _, ...userWithoutPassword } = matched;
      localStorage.setItem("userDetails", JSON.stringify(userWithoutPassword));
      onLogin(userWithoutPassword);
    } else {
      alert("Invalid username or password");
    }
  };

  return (
    <div style={{ padding: "30px", maxWidth: "400px", margin: "auto" }}>
      <h2>Login</h2>
      <select
        value={selectedUsername}
        onChange={(e) => setSelectedUsername(e.target.value)}
      >
        <option value="">Select a user</option>
        {dummyUsers.map((user) => (
          <option key={user.id} value={user.username}>
            {user.name} ({user.username})
          </option>
        ))}
      </select>

      <br />
      <input
        type="password"
        placeholder="Enter password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ marginTop: "10px", display: "block" }}
      />
      <br />
      <button onClick={handleLogin}>Login</button>
    </div>
  );
};
