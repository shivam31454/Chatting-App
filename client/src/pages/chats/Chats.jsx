import React, { useState } from "react";
import { Archive, MessageSquare, MessageSquarePlus, Search as SearchIcon, Star, Users } from "lucide-react";
import { toast } from "react-toastify";
import { toastTheme } from "../../constants";
import { ChatState } from "../../context/ChatProvider";
import Logo from "../../components/Logo";
import Groups from "./Groups";
import UserProfile from "../../components/UserProfile";
import ChatList from "./ChatList";
import CurrentChat from "./CurrentChat";
import SearchDrawer from "./SearchDrawer";
import AddToGroup from "./AddToGroup";

const NAV_TABS = [
  { id: "all", label: "All", icon: MessageSquare },
  { id: "unread", label: "Unread", icon: null },
  { id: "favorites", label: "Favorites", icon: Star },
  { id: "archived", label: "Archived", icon: Archive },
];

const Chats = () => {
  const { user, setUser, notification, chatPrefs, socket } = ChatState();

  const [searchDrawer, setSearchDrawer] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [activeNav, setActiveNav] = useState("all");
  const [filterQuery, setFilterQuery] = useState("");

  const logoutFun = () => {
    localStorage.clear();
    socket.current?.disconnect();
    toast.success("Signed out", toastTheme);
    setUser(null);
  };

  const chatFun = () => {
    setMobileShowChat(true);
  };

  const searchFun = () => {
    setSearchDrawer((prev) => !prev);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#070B14] text-[#F1F5F9] relative">
      {/* Subtle radial ambient lighting */}
      <div className="absolute inset-0 midnight-radial pointer-events-none" />

      {/* Search Users Slide-over Drawer */}
      <SearchDrawer
        showSearch={searchDrawer}
        searchFun={searchFun}
        onSelectChat={chatFun}
      />

      {/* Create Group Modal */}
      <AddToGroup show={showCreateGroup} setShow={setShowCreateGroup} />

      {/* LEFT SIDEBAR – Navigation & Conversations */}
      <aside
        className={`${
          mobileShowChat ? "hidden md:flex" : "flex"
        } flex-col w-full md:w-[336px] lg:w-[364px] shrink-0 h-full bg-[#0A1020] border-r border-[rgba(148,163,184,0.12)] min-h-0`}
      >
        {/* Top Brand Header + Actions */}
        <div className="px-4 pt-4 pb-3 border-b border-[rgba(148,163,184,0.1)] space-y-3 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Logo size="sm" />
              <div className="min-w-0">
                <h1 className="font-display text-sm font-semibold tracking-tight text-[#F1F5F9] truncate">
                  ChatKaro
                </h1>
                <p className="text-[10px] text-[#64748B] truncate">
                  Where conversations feel different.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowCreateGroup(true)}
                title="New group"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] active:scale-95 transition"
              >
                <Users className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSearchDrawer(true)}
                title="New chat"
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#3B82F6] hover:bg-[#3B82F6] hover:text-white active:scale-95 transition shadow-[0_0_16px_rgba(59,130,246,0.18)]"
              >
                <MessageSquarePlus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search Conversations Input */}
          <div className="relative">
            <SearchIcon className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.12)] text-xs text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/15 transition"
            />
          </div>

          {/* Navigation Filter Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.1)]">
            {NAV_TABS.map((tab) => {
              const isActive = activeNav === tab.id;
              const badgeCount =
                tab.id === "unread"
                  ? notification.length
                  : tab.id === "favorites"
                  ? chatPrefs.favorites.length
                  : tab.id === "archived"
                  ? chatPrefs.archived.length
                  : 0;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveNav(tab.id)}
                  className={`py-1.5 px-1 rounded-lg text-[10.5px] sm:text-[11px] font-medium inline-flex items-center justify-center gap-1 transition ${
                    isActive
                      ? "bg-[#101B2D] text-[#F1F5F9] border border-[#3B82F6]/30 shadow-[0_0_12px_rgba(59,130,246,0.15)]"
                      : "text-[#94A3B8] hover:text-[#F1F5F9]"
                  }`}
                >
                  <span className="truncate">{tab.label}</span>
                  {badgeCount > 0 && (
                    <span
                      className={`text-[9px] font-mono px-1 rounded-full ${
                        tab.id === "unread"
                          ? "bg-[#3B82F6] text-white"
                          : "bg-[#111D30] text-[#94A3B8]"
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Groups Strip */}
        <Groups
          chatFun={chatFun}
          onCreateGroup={() => setShowCreateGroup(true)}
        />

        {/* Conversation List */}
        <ChatList
          chatFun={chatFun}
          activeNav={activeNav}
          filterQuery={filterQuery}
          onSearchClick={() => setSearchDrawer(true)}
        />

        {/* Bottom Profile & Settings Bar */}
        <UserProfile user={user} onLogout={logoutFun} />
      </aside>

      {/* CENTER + RIGHT PANELS */}
      <main
        className={`${
          mobileShowChat ? "flex" : "hidden md:flex"
        } flex-1 flex-row h-full min-w-0 min-h-0`}
      >
        <CurrentChat
          onBack={() => setMobileShowChat(false)}
          onSearchClick={() => setSearchDrawer(true)}
        />
      </main>
    </div>
  );
};

export default Chats;
