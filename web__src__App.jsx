import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const api = async (path, options={}) => {
  const token = localStorage.getItem("token");
  const r = await fetch(API + path, {
    ...options,
    headers: {"Content-Type":"application/json", ...(token ? {Authorization:`Bearer ${token}`} : {}), ...(options.headers||{})}
  });
  const data = await r.json().catch(()=>({}));
  if (!r.ok) throw new Error(data.message || "Request failed");
  return data;
};

export default function App(){
  const [page,setPage]=useState("login");
  const [user,setUser]=useState(JSON.parse(localStorage.getItem("user")||"null"));
  const [questions,setQuestions]=useState([]);
  const [answers,setAnswers]=useState({});
  const [index,setIndex]=useState(0);
  const [result,setResult]=useState(null);
  const [error,setError]=useState("");

  useEffect(()=>{ if(user) setPage(user.quizCompleted ? "result" : "home"); },[]);

  const logout=()=>{localStorage.clear();setUser(null);setResult(null);setPage("login");};

  async function login(e){
    e.preventDefault(); setError("");
    try {
      const fd=new FormData(e.currentTarget);
      const d=await api("/auth/login",{method:"POST",body:JSON.stringify({email:fd.get("email"),password:fd.get("password")})});
      localStorage.setItem("token",d.token); localStorage.setItem("user",JSON.stringify(d.user));
      setUser(d.user); setPage(d.user.quizCompleted?"result":"home");
    } catch(e){setError(e.message);}
  }
  async function register(e){
    e.preventDefault(); setError("");
    try {
      const fd=new FormData(e.currentTarget);
      const d=await api("/auth/register",{method:"POST",body:JSON.stringify({name:fd.get("name"),email:fd.get("email"),password:fd.get("password")})});
      localStorage.setItem("token",d.token); localStorage.setItem("user",JSON.stringify(d.user));
      setUser(d.user); setPage("home");
    } catch(e){setError(e.message);}
  }
  async function start(){
    try { setQuestions(await api("/quiz/questions")); setAnswers({}); setIndex(0); setPage("quiz"); }
    catch(e){setError(e.message); if(e.message.includes("already")) setPage("result");}
  }
  async function submit(){
    setError("");
    if(Object.keys(answers).length!==questions.length){setError("Please answer every question before submitting.");return;}
    try {
      const d=await api("/quiz/submit",{method:"POST",body:JSON.stringify({answers:Object.entries(answers).map(([questionId,answer])=>({questionId,answer}))})});
      setResult(d.result);
      const u={...user,quizCompleted:true}; setUser(u); localStorage.setItem("user",JSON.stringify(u)); setPage("result");
    } catch(e){setError(e.message);}
  }

  if(!user || page==="login") return <Auth title="Student Login" onSubmit={login} register={()=>setPage("register")} error={error}/>;
  if(page==="register") return <Auth title="Create Student Account" registerMode onSubmit={register} login={()=>setPage("login")} error={error}/>;
  if(page==="home") return <Layout logout={logout}><h1>Quiz Portal</h1><p>Welcome, <b>{user.name}</b>.</p><p>You can take the quiz only once.</p><button onClick={start}>Start Quiz</button>{error&&<p className="error">{error}</p>}</Layout>;
  if(page==="quiz"){
    const q=questions[index];
    return <Layout logout={logout}>
      <div className="top"><span>Question {index+1} of {questions.length}</span><span>{Math.round(((index+1)/questions.length)*100)}%</span></div>
      <div className="bar"><div style={{width:`${((index+1)/questions.length)*100}%`}}/></div>
      <h2>{q.question}</h2>
      <div className="options">{Object.entries(q.options).map(([key,value])=><button key={key} className={answers[q._id]===key?"selected":""} onClick={()=>setAnswers({...answers,[q._id]:key})}><b>{key}.</b> {value}</button>)}</div>
      {error&&<p className="error">{error}</p>}
      <div className="nav">
        <button disabled={index===0} onClick={()=>setIndex(index-1)}>Previous</button>
        {index<questions.length-1 ? <button onClick={()=>setIndex(index+1)}>Next</button> : <button onClick={submit}>Submit Quiz</button>}
      </div>
    </Layout>;
  }
  return <Layout logout={logout}>
    <div className="result"><h1>Quiz Completed</h1><div className="score">{result?.percentage ?? "—"}%</div>
    <p>Correct: <b>{result?.correct ?? "—"}</b></p><p>Wrong: <b>{result?.wrong ?? "—"}</b></p><p>Total: <b>{result?.totalQuestions ?? "—"}</b></p>
    <p>Your result has been recorded. A detailed report is sent to the administrator email.</p></div>
  </Layout>;
}

function Auth({title,onSubmit,registerMode,register,login,error}){return <main className="auth"><form onSubmit={onSubmit} className="card"><h1>{title}</h1>{registerMode&&<input name="name" placeholder="Full name" required/>}<input name="email" type="email" placeholder="Email" required/><input name="password" type="password" placeholder="Password (min 6 chars)" minLength="6" required/><button>{registerMode?"Create Account":"Login"}</button>{error&&<p className="error">{error}</p>}{registerMode?<p>Already registered? <a onClick={login}>Login</a></p>:<p>New student? <a onClick={register}>Create account</a></p>}</form></main>}
function Layout({children,logout}){return <main><header><strong>Quiz App</strong><button className="small" onClick={logout}>Logout</button></header><section className="card">{children}</section></main>}
