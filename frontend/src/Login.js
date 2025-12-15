import axios from "axios";
import { useContext, useState } from "react";
import { AuthContext } from "./AuthContext";

export default function Login() {
  const { setToken } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function login() {
    const res = await axios.post("/login", { email, password });
    setToken(res.data.token);
    window.location = "/dashboard";
  }

  return (
    <>
      <input placeholder="Email" onChange={e=>setEmail(e.target.value)} />
      <input placeholder="Password" type="password" onChange={e=>setPassword(e.target.value)} />
      <button onClick={login}>Login</button>
    </>
  );
}
