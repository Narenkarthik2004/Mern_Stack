import axios from "axios";
import { useState } from "react";

export default function Register() {
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");

  async function register() {
    await axios.post("/register", {name,email,password});
    alert("Registered");
  }

  return (
    <>
      <input placeholder="Name" onChange={e=>setName(e.target.value)} />
      <input placeholder="Email" onChange={e=>setEmail(e.target.value)} />
      <input placeholder="Password" type="password" onChange={e=>setPassword(e.target.value)} />
      <button onClick={register}>Register</button>
    </>
  );
}
