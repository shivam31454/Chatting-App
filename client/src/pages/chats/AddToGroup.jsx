import React, { useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search as SearchIcon, Users, X } from "lucide-react";
import { toast } from "react-toastify";
import { ChatState } from "../../context/ChatProvider";
import { SERVER_URL, toastTheme } from "../../constants";
import Chat from "../../components/Chat";
import ChatsLoader from "../../loaders/ChatsLoader";

const AddToGroup = ({ show, setShow }) => {
  const [loader, setLoader] = useState(false);
  const { user, groups, setGroups } = ChatState();
  const [search, setSearch] = useState("");
  const [data, setData] = useState([]);
  const [members, setMembers] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [showResults, setShowResults] = useState(false);

  const fetchUsers = async (query) => {
    const URL = `${SERVER_URL}/api/users?search=${encodeURIComponent(query)}`;
    const response = await fetch(URL, {
      headers: { Authorization: `Bearer ${user.token}` },
    });
    const result = await response.json();
    if (!response.ok || !Array.isArray(result)) {
      throw new Error(result?.message || "Unable to search");
    }
    return result;
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) {
      toast.warn("Type a name or email to search", toastTheme);
      return;
    }
    setShowResults(true);
    setLoader(true);
    try {
      const users = await fetchUsers(search.trim());
      setData(users);
    } catch (error) {
      toast.error("Unable to search", toastTheme);
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  const selectUser = (name, id) => {
    if (members.some((m) => m[1] === id)) {
      toast.info("User already selected", toastTheme);
      return;
    }
    setMembers([...members, [name, id]]);
    setShowResults(false);
    setSearch("");
  };

  const removeUser = (value) => {
    setMembers(members.filter((element) => element[1] !== value[1]));
  };

  const createGroup = async (e) => {
    e.preventDefault();
    const users = members.map((member) => member[1]);

    if (!groupName.trim()) {
      toast.warn("Enter a group name", toastTheme);
      return;
    }

    if (users.length < 2) {
      toast.warn("Select at least 2 members to create a group", toastTheme);
      return;
    }

    try {
      const URL = `${SERVER_URL}/api/chats/groups`;
      const response = await fetch(URL, {
        method: "POST",
        body: JSON.stringify({
          name: groupName.trim(),
          users,
        }),
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result?._id) {
        toast.error(result?.message || "Unable to create group", toastTheme);
        return;
      }
      setGroups([...groups, result]);
      toast.success("Group created", toastTheme);
      setShow(false);
      setGroupName("");
      setMembers([]);
      setData([]);
      setShowResults(false);
    } catch (error) {
      toast.error("Unable to create group", toastTheme);
      console.log(error);
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShow(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-md rounded-2xl bg-[#0B1220] border border-[rgba(148,163,184,0.16)] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[rgba(148,163,184,0.12)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6]">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#F1F5F9]">
                    Create group
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Add at least 2 other members
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShow(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] transition"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <form onSubmit={createGroup} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Group name
                  </label>
                  <input
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="e.g. Product Team"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Add members
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <SearchIcon className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search people..."
                        className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-xs text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] transition"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSearch}
                      className="h-10 px-3.5 rounded-xl bg-[#101B2D] hover:bg-[#111D30] border border-[rgba(148,163,184,0.16)] text-xs font-medium text-[#F1F5F9] transition shrink-0"
                    >
                      Find
                    </button>
                  </div>
                </div>

                {members.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {members.map((member) => (
                      <span
                        key={member[1]}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-xs text-[#93C5FD]"
                      >
                        <span className="capitalize">{member[0]}</span>
                        <button
                          type="button"
                          onClick={() => removeUser(member)}
                          className="text-[#93C5FD] hover:text-white"
                          aria-label={`Remove ${member[0]}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {showResults && (
                  <div className="max-h-44 overflow-y-auto rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.12)] p-1 space-y-0.5">
                    {loader ? (
                      <ChatsLoader />
                    ) : data.length === 0 ? (
                      <p className="text-xs text-[#64748B] text-center py-4">
                        No matching users found
                      </p>
                    ) : (
                      data.map((value) => (
                        <button
                          type="button"
                          key={value._id}
                          onClick={() => selectUser(value.name, value._id)}
                          className="w-full block text-left"
                        >
                          <Chat
                            name={value.name}
                            src={value.pic}
                            subText={value.email}
                          />
                        </button>
                      ))
                    )}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShow(false)}
                    className="h-9 px-4 rounded-xl text-xs font-medium text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:brightness-110 active:scale-95 text-xs font-medium text-white transition shadow-[0_0_18px_rgba(59,130,246,0.3)]"
                  >
                    Create group
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default AddToGroup;
