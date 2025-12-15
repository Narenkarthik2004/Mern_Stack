import axios from "axios";
import { useContext, useEffect, useState, useRef } from "react";
import { AuthContext } from "./AuthContext";
import io from "socket.io-client";

let socket = null;

export default function Dashboard() {
  const { token } = useContext(AuthContext);
  const [users,setUsers]=useState([]);
  const [msg,setMsg]=useState("");
  const [chat,setChat]=useState([]);
  const [searchVal, setSearchVal] = useState("");
  const initRef = useRef(false);
  const searchTimeoutRef = useRef(null);

  useEffect(()=>{
    if(initRef.current) return;
    initRef.current = true;
    
    if(!socket) socket = io("http://localhost:5000");
    
    const handleChat = (m) => setChat(c=>[...c,m]);
    socket.on("chat", handleChat);
    
    return () => {
      socket.off("chat", handleChat);
    };
  },[]);

  useEffect(()=>{
    if(searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    
    if(!searchVal) {
      setUsers([]);
      return;
    }
    
    searchTimeoutRef.current = setTimeout(async () => {
      const res = await axios.get(`/users?search=${searchVal}`);
      setUsers(res.data);
    }, 300);

    return () => {
      if(searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchVal]);

  async function upload(e){
    const f=new FormData();
    f.append("file",e.target.files[0]);
    await axios.post("/upload",f,{headers:{token}});
  }

  return (
    <>
      <input placeholder="Search users" onChange={e=>setSearchVal(e.target.value)} />
      {users.map(u=><p key={u._id}>{u.name}</p>)}

      <input type="file" onChange={upload} />

      {chat.map((c,i)=><p key={i}>{c}</p>)}
      <input placeholder="Type message" value={msg} onChange={e=>setMsg(e.target.value)} />
      <button onClick={()=>{socket.emit("chat",msg); setChat(c=>[...c,msg]); setMsg("");}}>Send</button>
    </>
  );
}
