import React, { useRef, useState } from "react";
import {
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Music,
  Paperclip,
  SendHorizonal,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { ChatState } from "../context/ChatProvider";
import { SERVER_URL, toastTheme } from "../constants";

const MAX_FILE_SIZE = 12 * 1024 * 1024;
const MAX_FILES = 5;

const formatBytes = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileIcon = (type = "") => {
  if (type.startsWith("image/"))
    return <ImageIcon className="w-4 h-4 text-[#3B82F6]" />;
  if (type.startsWith("video/"))
    return <Film className="w-4 h-4 text-[#22D3EE]" />;
  if (type.startsWith("audio/"))
    return <Music className="w-4 h-4 text-[#22C55E]" />;
  return <FileText className="w-4 h-4 text-[#94A3B8]" />;
};

function Uploadcare({ socket, selectedChat, setShowFileUploadOption }) {
  const { user, setMessages } = ChatState();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const valid = [];
    for (const file of incoming) {
      if (file.size > MAX_FILE_SIZE) {
        toast.warn(`${file.name} exceeds 12 MB limit`, toastTheme);
        continue;
      }
      valid.push(file);
    }

    setSelectedFiles((prev) => {
      const combined = [...prev, ...valid];
      if (combined.length > MAX_FILES) {
        toast.warn(`Maximum ${MAX_FILES} files at once`, toastTheme);
        return combined.slice(0, MAX_FILES);
      }
      return combined;
    });
  };

  const removeFile = (indexToRemove) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSendFiles = async () => {
    if (selectedFiles.length === 0 || uploading) return;

    setUploading(true);
    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });

      const uploadRes = await fetch(`${SERVER_URL}/api/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
        body: formData,
      });

      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !Array.isArray(uploadData.files)) {
        throw new Error(uploadData?.message || "Failed to upload files");
      }

      for (const uploaded of uploadData.files) {
        const msgRes = await fetch(`${SERVER_URL}/api/messages`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({
            chatId: selectedChat._id,
            content: uploaded.url,
            messageType: uploaded.contentType || "application/octet-stream",
            mediaName: uploaded.filename || "file",
          }),
        });

        const msgData = await msgRes.json();
        if (!msgRes.ok || !msgData?._id) {
          throw new Error(msgData?.message || "Failed to send attachment");
        }

        setMessages((prev) => [...prev, msgData]);
        socket?.emit("new message", msgData);
      }

      setSelectedFiles([]);
      setShowFileUploadOption(false);
    } catch (error) {
      toast.error(error?.message || "Attachment upload failed", toastTheme);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-72 sm:w-80 bg-[#0B1220] rounded-2xl border border-[rgba(148,163,184,0.16)] shadow-2xl p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Paperclip className="w-3.5 h-3.5 text-[#3B82F6]" />
          <span className="text-xs font-semibold text-[#F1F5F9]">
            Attach files
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowFileUploadOption(false)}
          className="w-6 h-6 rounded-md flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] transition"
          aria-label="Close attachment picker"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={`cursor-pointer rounded-xl border border-dashed px-4 py-5 text-center transition ${
          dragging
            ? "border-[#3B82F6] bg-[#3B82F6]/10"
            : "border-[rgba(148,163,184,0.2)] bg-[#070B14]/70 hover:border-[#3B82F6]/60 hover:bg-[#101B2D]/60"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <UploadCloud className="w-6 h-6 text-[#3B82F6] mx-auto mb-1.5" />
        <p className="text-xs font-medium text-[#F1F5F9]">
          Click or drag files here
        </p>
        <p className="text-[11px] text-[#64748B] mt-0.5">
          Images, video, audio, PDFs · up to 12 MB
        </p>
      </div>

      {selectedFiles.length > 0 && (
        <div className="max-h-40 overflow-y-auto space-y-1.5 pr-0.5">
          {selectedFiles.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[#101B2D] border border-[rgba(148,163,184,0.12)]"
            >
              <div className="w-7 h-7 rounded-lg bg-[#070B14] flex items-center justify-center shrink-0">
                {getFileIcon(file.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[#F1F5F9] truncate">
                  {file.name}
                </p>
                <p className="text-[10px] font-mono text-[#64748B]">
                  {formatBytes(file.size)}
                </p>
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={() => removeFile(idx)}
                className="text-[#64748B] hover:text-[#F87171] transition disabled:opacity-50"
                aria-label={`Remove ${file.name}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedFiles.length > 0 && (
        <button
          type="button"
          disabled={uploading}
          onClick={handleSendFiles}
          className="w-full h-9 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:brightness-110 active:scale-[0.98] disabled:opacity-60 text-xs font-medium text-white inline-flex items-center justify-center gap-2 transition shadow-[0_0_18px_rgba(59,130,246,0.3)]"
        >
          {uploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <SendHorizonal className="w-3.5 h-3.5" />
              Send {selectedFiles.length}{" "}
              {selectedFiles.length === 1 ? "file" : "files"}
            </>
          )}
        </button>
      )}
    </div>
  );
}

export default Uploadcare;
