import React from "react";
import {
  Archive,
  Bell,
  BellOff,
  Download,
  FileText,
  Pin,
  Search as SearchIcon,
  Settings2,
  Star,
  Users,
  X,
} from "lucide-react";
import Avatar from "../../components/Avatar";
import { ChatState } from "../../context/ChatProvider";
import {
  SERVER_URL,
  fetchChatName,
  formatLastSeen,
  getChatUser,
} from "../../constants";

const resolveMediaUrl = (url = "") =>
  typeof url === "string" && url.startsWith("/") ? `${SERVER_URL}${url}` : url;

const ContactPanel = ({
  show,
  onClose,
  searchInChat,
  setSearchInChat,
  onOpenGroupSettings,
}) => {
  const {
    user,
    selectedChat,
    messages,
    onlineUsers,
    chatPrefs,
    togglePin,
    toggleFavorite,
    toggleArchive,
    toggleMute,
  } = ChatState();

  if (!show || !selectedChat) return null;

  const otherUser = getChatUser(selectedChat, user);
  const title = fetchChatName(selectedChat, user);
  const isOnline = Array.isArray(selectedChat.users)
    ? selectedChat.users.some(
        (u) => u?._id !== user?._id && onlineUsers.includes(u?._id)
      )
    : false;

  const isPinned = chatPrefs.pinned.includes(selectedChat._id);
  const isFavorite = chatPrefs.favorites.includes(selectedChat._id);
  const isArchived = chatPrefs.archived.includes(selectedChat._id);
  const isMuted = chatPrefs.muted.includes(selectedChat._id);

  const sharedMedia = (messages || []).filter(
    (m) =>
      m?.messageType &&
      (m.messageType.includes("image") || m.messageType.includes("video"))
  );

  const sharedFiles = (messages || []).filter(
    (m) =>
      m?.messageType &&
      m.messageType !== "text" &&
      !m.messageType.includes("image") &&
      !m.messageType.includes("video")
  );

  const panelBody = (
    <div className="flex flex-col h-full w-full bg-[#0A1020] text-[#F1F5F9]">
      {/* Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[rgba(148,163,184,0.12)] shrink-0">
        <span className="font-display text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          {selectedChat.isGroupChat ? "Group Info" : "Contact Info"}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] transition"
          aria-label="Close contact info"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Profile Identity */}
        <div className="flex flex-col items-center text-center space-y-2.5 pt-2">
          <Avatar
            src={selectedChat.isGroupChat ? null : otherUser?.pic}
            name={title}
            size="xl"
            online={!selectedChat.isGroupChat && isOnline}
            icon={selectedChat.isGroupChat ? <Users className="w-7 h-7" /> : null}
          />
          <div>
            <h3 className="font-display text-base font-semibold text-[#F1F5F9] capitalize">
              {title}
            </h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              {selectedChat.isGroupChat
                ? `${selectedChat.users?.length || 0} members`
                : otherUser?.email}
            </p>
            <p
              className={`text-[11px] mt-1 font-medium ${
                isOnline ? "text-[#22C55E]" : "text-[#64748B]"
              }`}
            >
              {isOnline
                ? "Active now"
                : formatLastSeen(
                    selectedChat.latestMessage?.updatedAt ||
                      selectedChat.updatedAt
                  )}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => toggleMute(selectedChat._id)}
            className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl border text-[11px] transition active:scale-95 ${
              isMuted
                ? "bg-[#3B82F6]/15 border-[#3B82F6]/40 text-[#22D3EE]"
                : "bg-[#101B2D]/70 border-[rgba(148,163,184,0.12)] text-[#94A3B8] hover:text-[#F1F5F9]"
            }`}
          >
            {isMuted ? (
              <BellOff className="w-3.5 h-3.5" />
            ) : (
              <Bell className="w-3.5 h-3.5" />
            )}
            <span>{isMuted ? "Muted" : "Mute"}</span>
          </button>

          <button
            type="button"
            onClick={() => togglePin(selectedChat._id)}
            className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl border text-[11px] transition active:scale-95 ${
              isPinned
                ? "bg-[#3B82F6]/15 border-[#3B82F6]/40 text-[#22D3EE]"
                : "bg-[#101B2D]/70 border-[rgba(148,163,184,0.12)] text-[#94A3B8] hover:text-[#F1F5F9]"
            }`}
          >
            <Pin className="w-3.5 h-3.5" />
            <span>{isPinned ? "Pinned" : "Pin"}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(selectedChat._id)}
            className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl border text-[11px] transition active:scale-95 ${
              isFavorite
                ? "bg-amber-400/10 border-amber-400/35 text-amber-300"
                : "bg-[#101B2D]/70 border-[rgba(148,163,184,0.12)] text-[#94A3B8] hover:text-[#F1F5F9]"
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 ${isFavorite ? "fill-amber-400" : ""}`}
            />
            <span>{isFavorite ? "Starred" : "Star"}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleArchive(selectedChat._id)}
            className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl border text-[11px] transition active:scale-95 ${
              isArchived
                ? "bg-[#3B82F6]/15 border-[#3B82F6]/40 text-[#3B82F6]"
                : "bg-[#101B2D]/70 border-[rgba(148,163,184,0.12)] text-[#94A3B8] hover:text-[#F1F5F9]"
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>{isArchived ? "Archived" : "Archive"}</span>
          </button>
        </div>

        {/* Search in Conversation */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Search in conversation
          </span>
          <div className="relative">
            <SearchIcon className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInChat}
              onChange={(e) => setSearchInChat(e.target.value)}
              placeholder="Filter messages..."
              className="w-full h-9 pl-9 pr-8 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.12)] text-xs text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] transition"
            />
            {searchInChat && (
              <button
                type="button"
                onClick={() => setSearchInChat("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#F1F5F9]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Group Members */}
        {selectedChat.isGroupChat && Array.isArray(selectedChat.users) && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Members ({selectedChat.users.length})
              </span>
              {selectedChat.groupAdmin?._id === user?._id && (
                <button
                  type="button"
                  onClick={onOpenGroupSettings}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3B82F6] hover:text-[#22D3EE] transition"
                >
                  <Settings2 className="w-3 h-3" />
                  Manage
                </button>
              )}
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {selectedChat.users.map((member) => (
                <div
                  key={member._id}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[#101B2D]/60 border border-[rgba(148,163,184,0.08)]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar
                      src={member.pic}
                      name={member.name}
                      size="xs"
                      online={onlineUsers.includes(member._id)}
                    />
                    <span className="text-xs text-[#F1F5F9] truncate capitalize">
                      {member.name}
                    </span>
                  </div>
                  {selectedChat.groupAdmin?._id === member._id && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#3B82F6]/15 text-[#22D3EE]">
                      admin
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shared Media */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Shared Media
            </span>
            <span className="text-[10px] font-mono text-[#64748B]">
              {sharedMedia.length}
            </span>
          </div>
          {sharedMedia.length === 0 ? (
            <p className="text-xs text-[#64748B] py-2">No shared media yet.</p>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {sharedMedia.slice(0, 9).map((m) => {
                const url = resolveMediaUrl(m.content);
                return (
                  <a
                    key={m._id}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="aspect-square rounded-lg overflow-hidden bg-[#101B2D] border border-[rgba(148,163,184,0.12)] hover:border-[#3B82F6]/50 transition"
                  >
                    {m.messageType.includes("image") ? (
                      <img
                        src={url}
                        alt={m.mediaName || "media"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        src={url}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Shared Files */}
        <div className="space-y-2 pb-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Shared Files
            </span>
            <span className="text-[10px] font-mono text-[#64748B]">
              {sharedFiles.length}
            </span>
          </div>
          {sharedFiles.length === 0 ? (
            <p className="text-xs text-[#64748B] py-2">No shared files yet.</p>
          ) : (
            <div className="space-y-1.5">
              {sharedFiles.slice(0, 6).map((f) => {
                const url = resolveMediaUrl(f.content);
                return (
                  <a
                    key={f._id}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    download={f.mediaName || "file"}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[#101B2D]/70 border border-[rgba(148,163,184,0.12)] hover:border-[#3B82F6]/40 transition"
                  >
                    <FileText className="w-4 h-4 text-[#22D3EE] shrink-0" />
                    <span className="text-xs text-[#F1F5F9] truncate flex-1">
                      {f.mediaName || "Attachment"}
                    </span>
                    <Download className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop inline panel */}
      <aside className="hidden xl:flex w-[310px] shrink-0 h-full border-l border-[rgba(148,163,184,0.12)]">
        {panelBody}
      </aside>

      {/* Tablet/Mobile overlay drawer */}
      <div className="xl:hidden fixed inset-0 z-40 flex justify-end">
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        />
        <aside className="relative z-50 w-full max-w-[330px] h-full border-l border-[rgba(148,163,184,0.16)] shadow-2xl">
          {panelBody}
        </aside>
      </div>
    </>
  );
};

export default ContactPanel;
