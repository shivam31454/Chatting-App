import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import LoginSignUp from "./pages/loginSignUp/LoginSignUp";
import Chats from "./pages/chats/Chats";
import { ChatState } from "./context/ChatProvider";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const App = () => {
  const { user } = ChatState();

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={!user ? <LoginSignUp /> : <Chats />} />
        <Route path="/chats" element={user ? <Chats /> : <LoginSignUp />} />
        <Route path="*" element={user ? <Chats /> : <LoginSignUp />} />
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={2200}
        hideProgressBar
        newestOnTop
        closeOnClick
        pauseOnFocusLoss={false}
        draggable
        pauseOnHover
        theme="dark"
        toastClassName="!bg-[#111D30] !text-[#F1F5F9] !border !border-[rgba(148,163,184,0.18)] !rounded-xl !text-xs !font-medium !shadow-2xl"
      />
    </BrowserRouter>
  );
};

export default App;
