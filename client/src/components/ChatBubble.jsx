import React from "react";
import { motion } from "framer-motion";
import { Check, CheckCheck, Copy, Pencil, Reply, Trash2 } from "lucide-react";
import ShowMedia from "./ShowMedia";
import Avatar from "./Avatar";
import { formatMessageTime } from "../constants";

const ChatBubble = ({
  message,
  position,
  showAvatar = true,
  isGroup = false,
  isGrouped = false,
  isRecipientOnline = false,
  onReply,
  onCopy,
  onEdit,
  onDelete,
}) => {
  const isOutgoing = position === "end";
  const time = formatMessageTime(message?.updatedAt || message?.createdAt);
  const isText = message?.messageType === "text" || !message?.messageType;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className={`group flex items-end gap-2.5 ${
        isOutgoing ? "justify-end" : "justify-start"
      } ${isGrouped ? "mt-1" : "mt-3.5"}`}
    >
      {!isOutgoing && (
        <div className="w-7 shrink-0">
          {showAvatar ? (
            <Avatar
              src={message?.sender?.pic}
              name={message?.sender?.name}
              size="xs"
              ringClass="ring-[#070B14]"
            />
          ) : null}
        </div>
      )}

      <div
        className={`flex flex-col min-w-0 max-w-[80%] sm:max-w-[66%] ${
          isOutgoing ? "items-end" : "items-start"
        }`}
      >
        {!isOutgoing && isGroup && showAvatar && message?.sender?.name && (
          <span className="text-[11px] font-medium text-[#22D3EE] mb-1 ml-1">
            {message.sender.name}
          </span>
        )}

        <div
          className={`flex items-center gap-1.5 ${
            isOutgoing ? "flex-row" : "flex-row-reverse"
          }`}
        >
          {/* Hover Action Bar */}
          <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-0.5 px-1.5 py-1 rounded-lg bg-[#0B1220]/95 border border-[rgba(148,163,184,0.14)] shadow-lg">
            {onReply && (
              <button
                type="button"
                onClick={() => onReply(message)}
                title="Reply"
                className="p-1 rounded text-[#94A3B8] hover:text-[#22D3EE] hover:bg-[#101B2D] transition"
              >
                <Reply className="w-3.5 h-3.5" />
              </button>
            )}
            {onCopy && isText && (
              <button
                type="button"
                onClick={() => onCopy(message.content)}
                title="Copy message"
                className="p-1 rounded text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] transition"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            )}
            {isOutgoing && isText && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(message)}
                title="Edit message"
                className="p-1 rounded text-[#94A3B8] hover:text-[#3B82F6] hover:bg-[#101B2D] transition"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            {isOutgoing && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(message)}
                title="Delete message"
                className="p-1 rounded text-[#94A3B8] hover:text-[#F87171] hover:bg-[#F87171]/10 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Message Bubble */}
          <div
            className={`min-w-0 px-3.5 py-2.5 rounded-2xl text-[13.5px] leading-relaxed break-words [overflow-wrap:anywhere] ${
              isOutgoing
                ? "bg-gradient-to-br from-[#3B82F6] to-[#2563EB] text-white rounded-br-sm shadow-[0_6px_22px_rgba(37,99,235,0.28)]"
                : "bg-[#111D30] text-[#F1F5F9] border border-[rgba(148,163,184,0.12)] rounded-bl-sm"
            }`}
          >
            {/* Quoted Reply Block */}
            {message?.replyTo && (
              <div
                className={`mb-2 px-2.5 py-1.5 rounded-lg border-l-2 text-[11px] ${
                  isOutgoing
                    ? "bg-black/20 border-[#22D3EE] text-white/90"
                    : "bg-[#070B14]/60 border-[#3B82F6] text-[#94A3B8]"
                }`}
              >
                <p className="font-semibold text-[10px] mb-0.5 text-[#22D3EE]">
                  {message.replyTo?.sender?.name || "Message"}
                </p>
                <p className="truncate max-w-[220px]">
                  {message.replyTo.messageType &&
                  message.replyTo.messageType !== "text"
                    ? `Attachment: ${message.replyTo.mediaName || "file"}`
                    : message.replyTo.content}
                </p>
              </div>
            )}

            {isText ? (
              <p className="whitespace-pre-wrap">{message?.content}</p>
            ) : (
              <ShowMedia
                mediaType={message.messageType}
                mediaUrl={message.content}
                mediaName={message.mediaName}
              />
            )}
          </div>
        </div>

        {/* Timestamp, Edited & Read Receipt */}
        <div className="mt-1 px-1 flex items-center gap-1.5 text-[10px] font-mono text-[#64748B]">
          {message?.edited && <span>(edited)</span>}
          {time && <span>{time}</span>}
          {isOutgoing &&
            (isRecipientOnline ? (
              <CheckCheck className="w-3.5 h-3.5 text-[#22D3EE]" />
            ) : (
              <Check className="w-3 h-3 text-[#64748B]" />
            ))}
        </div>
      </div>
    </motion.div>
  );
};

export default ChatBubble;
