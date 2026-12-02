import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import ChatProvider from "./context/ChatProvider";
import App from "./App";
import ChatBubble from "./components/ChatBubble";
import { fetchChatName, getInitials } from "./constants";

beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
});

afterEach(() => {
  localStorage.clear();
});

test("renders ChatKaro login screen when unauthenticated", () => {
  render(
    <ChatProvider>
      <App />
    </ChatProvider>
  );
  expect(screen.getAllByText(/ChatKaro/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
  expect(screen.getByPlaceholderText("you@company.com")).toBeInTheDocument();
});

test("switches to Create account tab and renders password strength indicator", () => {
  render(
    <ChatProvider>
      <App />
    </ChatProvider>
  );
  const createBtns = screen.getAllByRole("button", { name: /Create account/i });
  fireEvent.click(createBtns[0]);

  expect(screen.getByText(/Create your account/i)).toBeInTheDocument();
  const pwdInput = screen.getByPlaceholderText("Min 8 chars");
  fireEvent.change(pwdInput, { target: { value: "StrongPass1" } });
  expect(screen.getByText(/Password strength/i)).toBeInTheDocument();
  expect(screen.getByText("Strong")).toBeInTheDocument();
});

test("renders ChatBubble outgoing and incoming with quoted reply", () => {
  const msg = {
    _id: "m1",
    content: "Hello world",
    messageType: "text",
    edited: true,
    sender: { _id: "u1", name: "Alice" },
    replyTo: { _id: "m0", content: "Original", messageType: "text", sender: { name: "Bob" } },
    createdAt: "2026-12-02T10:00:00.000Z",
  };
  render(<ChatBubble message={msg} position="end" isRecipientOnline />);
  expect(screen.getByText("Hello world")).toBeInTheDocument();
  expect(screen.getByText("Original")).toBeInTheDocument();
  expect(screen.getByText("(edited)")).toBeInTheDocument();
});

test("constants helpers resolve chat names and initials safely", () => {
  expect(getInitials("Elena Rostova")).toBe("ER");
  expect(getInitials("")).toBe("?");
  const dm = {
    isGroupChat: false,
    users: [
      { _id: "1", name: "Alice" },
      { _id: "2", name: "Bob" },
    ],
  };
  expect(fetchChatName(dm, { _id: "1", name: "Alice" })).toBe("Bob");
  expect(fetchChatName({ isGroupChat: true, chatName: "Core Team" }, { _id: "1" })).toBe("Core Team");
});
