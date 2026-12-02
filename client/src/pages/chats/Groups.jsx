import React, { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "react-toastify";
import GroupIcon from "../../components/GroupIcon";
import GroupLoader from "../../loaders/GroupLoader";
import { ChatState } from "../../context/ChatProvider";
import { SERVER_URL, toastTheme } from "../../constants";

const Groups = ({ chatFun, onCreateGroup }) => {
  const { user, groups, setGroups, selectedChat, setMessages, setSelectedChat } =
    ChatState();
  const [loading, setLoading] = useState(true);

  const fetchGroups = useCallback(async () => {
    if (!user?.token) return;
    try {
      const URL = `${SERVER_URL}/api/chats/groups`;
      const response = await fetch(URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(data?.message || "Unable to get groups");
      }
      setGroups(data);
    } catch (error) {
      toast.error("Unable to get groups", toastTheme);
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [setGroups, user?.token]);

  const fetchCurrentChats = async (id) => {
    try {
      const URL = `${SERVER_URL}/api/messages/${id}`;
      const response = await fetch(URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(data?.message || "Unable to load messages");
      }
      setMessages(data);
    } catch (error) {
      toast.error(error.message, toastTheme);
    }
  };

  const accessGroup = async (group) => {
    await fetchCurrentChats(group._id);
    setSelectedChat(group);
    chatFun();
  };

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  return (
    <div className="px-4 py-3 border-b border-[rgba(148,163,184,0.1)] shrink-0">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
          Groups
        </h2>
        <span className="text-[10px] font-mono text-[#64748B]">
          {groups.length}
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
        <GroupIcon
          isCreate
          groupName="New"
          clickFun={onCreateGroup}
          icon={<Plus className="w-3.5 h-3.5" />}
        />
        {loading ? (
          <GroupLoader />
        ) : (
          groups.map((group) => (
            <GroupIcon
              key={group._id}
              groupName={group.chatName}
              active={selectedChat?._id === group._id}
              clickFun={() => accessGroup(group)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Groups;
