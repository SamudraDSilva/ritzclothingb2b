import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import {
  MessageCircle,
  Send,
  X,
  Minimize2,
  Maximize2,
  Plus,
} from "lucide-react";
import { useChat } from "@/contexts/ChatContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/useToast";

export function ChatWidget() {
  const { user } = useAuth();
  const {
    conversations,
    activeConversation,
    messages,
    unreadCount,
    isConnected,
    setActiveConversation,
    sendMessage,
    markAsRead,
    loadConversations,
  } = useChat();
  const { toast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  console.log("ChatWidget: Rendering with state:", {
    unreadCount,
    isConnected,
    conversationsLength: conversations.length,
    activeConversation,
    isOpen,
    isMinimized,
    userExists: !!user,
    userId: user?._id,
    userRole: user?.role,
    messagesLength: messages.length,
    sendingMessage,
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (activeConversation && isOpen && !isMinimized) {
      console.log(
        "ChatWidget: Marking messages as read for conversation:",
        activeConversation
      );
      markAsRead(activeConversation);
    }
  }, [activeConversation, isOpen, isMinimized, markAsRead]);

  const generateSupportConversationId = () => {
    if (!user) return null;
    const adminId = "68b3cc97fa140eaf3740ad54"; // Admin's actual _id
    const sortedIds = [user._id.toString(), adminId].sort();
    return `conv_${sortedIds[0]}_${sortedIds[1]}`;
  };

  const startNewConversation = () => {
    console.log("ChatWidget: Starting new conversation with support");
    console.log("ChatWidget: User state:", {
      user: !!user,
      userId: user?._id,
      userRole: user?.role,
    });

    if (!user) {
      console.error("ChatWidget: No user found");
      toast({
        title: "Error",
        description: "Please log in to start a conversation",
        variant: "destructive",
      });
      return;
    }

    const supportConversationId = generateSupportConversationId();

    if (!supportConversationId) {
      console.error("ChatWidget: Could not generate conversation ID");
      toast({
        title: "Error",
        description: "Unable to start conversation",
        variant: "destructive",
      });
      return;
    }

    console.log(
      "ChatWidget: Generated support conversation ID:",
      supportConversationId
    );
    setActiveConversation(supportConversationId);
  };

  const handleSendMessage = async () => {
    console.log("ChatWidget: handleSendMessage called with:", {
      newMessage: newMessage.trim(),
      activeConversation,
      isConnected,
      user: !!user,
      userRole: user?.role,
      sendingMessage,
    });

    if (!newMessage.trim() || sendingMessage) {
      console.log("ChatWidget: Empty message or already sending, not sending");
      return;
    }

    if (!user) {
      console.error("ChatWidget: No user found");
      toast({
        title: "Error",
        description: "Please log in to send messages",
        variant: "destructive",
      });
      return;
    }

    let conversationId = activeConversation;
    if (!conversationId) {
      conversationId = generateSupportConversationId();
      if (!conversationId) {
        console.error("ChatWidget: Could not generate conversation ID");
        toast({
          title: "Error",
          description: "Unable to start conversation",
          variant: "destructive",
        });
        return;
      }
      console.log(
        "ChatWidget: Starting new conversation with ID:",
        conversationId
      );
      setActiveConversation(conversationId);
    }

    setSendingMessage(true);

    try {
      const messageData = {
        receiverId:
          user.role === "admin"
            ? "68b782fcc0047c11765b5025"
            : "68b3cc97fa140eaf3740ad54", // Admin sends to user, user sends to admin
        content: newMessage.trim(),
        conversationId: conversationId,
        messageType: "text",
      };

      console.log("ChatWidget: Sending message:", messageData);
      await sendMessage(messageData);
      setNewMessage("");

      toast({
        title: "Message sent",
        description: "Your message has been sent",
      });
    } catch (error: any) {
      console.error("ChatWidget: Error sending message:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setSendingMessage(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getOtherParticipant = (conversation: any) => {
    if (!user) return { firstName: "Support", lastName: "" };

    const sender = conversation.sender?.[0];
    const receiver = conversation.receiver?.[0];

    const other =
      sender?._id.toString() === user._id.toString() ? receiver : sender;
    return other || { firstName: "Support", lastName: "" };
  };

  const handleConversationSelect = (conversationId: string) => {
    console.log("ChatWidget: Selecting conversation:", conversationId);
    setActiveConversation(conversationId);

    const conversation = conversations.find(
      (conv) => conv._id === conversationId
    );
    if (conversation && conversation.unreadCount > 0) {
      markAsRead(conversationId);
      setTimeout(() => {
        loadConversations();
      }, 500);
    }
  };

  if (!isOpen) {
    console.log("ChatWidget: Rendering closed state");
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => {
            console.log("ChatWidget: Opening chat widget");
            setIsOpen(true);
          }}
          className="relative h-14 w-14 rounded-full shadow-lg"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs bg-red-500">
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </div>
    );
  }

  console.log(
    "ChatWidget: Rendering open state with activeConversation:",
    activeConversation
  );

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card
        className={`w-80 shadow-xl transition-all duration-300 ${
          isMinimized ? "h-14" : "h-96"
        }`}
      >
        <CardHeader className="flex flex-row items-center justify-between p-3 bg-blue-600 text-white rounded-t-lg">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            {activeConversation ? "Support Chat" : "Messages"}
            <Badge
              variant="secondary"
              className={`text-xs ${
                isConnected ? "bg-green-600" : "bg-yellow-600"
              }`}
            >
              {isConnected ? "Online" : "HTTP Mode"}
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-white hover:bg-blue-700"
              onClick={() => {
                console.log(
                  "ChatWidget: Toggling minimize state from",
                  isMinimized,
                  "to",
                  !isMinimized
                );
                setIsMinimized(!isMinimized);
              }}
            >
              {isMinimized ? (
                <Maximize2 className="h-3 w-3" />
              ) : (
                <Minimize2 className="h-3 w-3" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-white hover:bg-blue-700"
              onClick={() => {
                console.log("ChatWidget: Closing chat widget");
                setIsOpen(false);
              }}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>

        {!isMinimized && (
          <CardContent className="p-0 flex flex-col h-80">
            {!activeConversation ? (
              <ScrollArea className="flex-1 p-3">
                {conversations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm mb-3">No conversations yet</p>
                    <Button
                      onClick={() => {
                        console.log("ChatWidget: Start Chat button clicked");
                        startNewConversation();
                      }}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                      disabled={!user}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Start Chat with Support
                    </Button>
                    {!user && (
                      <p className="text-xs text-red-500 mt-2">
                        Please log in to start a conversation
                      </p>
                    )}
                    {user && !isConnected && (
                      <p className="text-xs text-yellow-600 mt-2">
                        Using HTTP mode - messages may take longer
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Conversations</span>
                      <Button
                        onClick={() => {
                          console.log(
                            "ChatWidget: New conversation button clicked"
                          );
                          startNewConversation();
                        }}
                        size="sm"
                        variant="outline"
                        disabled={!user}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        New
                      </Button>
                    </div>
                    {conversations.map((conversation) => {
                      const otherParticipant = getOtherParticipant(
                        conversation
                      ) || { firstName: "Support", lastName: "" };
                      return (
                        <div
                          key={conversation._id}
                          className={`p-2 rounded-lg border cursor-pointer hover:bg-gray-50 transition-colors ${
                            activeConversation === conversation._id
                              ? "bg-blue-50 border-blue-200"
                              : "bg-white"
                          }`}
                          onClick={() =>
                            handleConversationSelect(conversation._id)
                          }
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {otherParticipant.firstName}{" "}
                                {otherParticipant.lastName}
                                {otherParticipant.companyName &&
                                  ` (${otherParticipant.companyName})`}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {conversation.lastMessage.content}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              <span className="text-xs text-muted-foreground">
                                {formatTime(conversation.lastMessage.createdAt)}
                              </span>
                              {conversation.unreadCount > 0 && (
                                <Badge className="h-4 w-4 rounded-full p-0 flex items-center justify-center text-xs bg-blue-600">
                                  {conversation.unreadCount}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            ) : (
              <>
                <div className="p-2 border-b flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      console.log(
                        "ChatWidget: Going back to conversations list"
                      );
                      setActiveConversation(null);
                    }}
                  >
                    ← Back
                  </Button>
                  <span className="text-sm font-medium">Support Chat</span>
                </div>

                <ScrollArea className="flex-1 p-3">
                  <div className="space-y-3">
                    {messages.length === 0 && (
                      <div className="text-center py-4 text-muted-foreground">
                        <p className="text-sm">
                          Start your conversation with our support team
                        </p>
                        {!isConnected && (
                          <p className="text-xs text-yellow-600 mt-1">
                            Using HTTP mode - messages may take longer to appear
                          </p>
                        )}
                      </div>
                    )}
                    {messages.map((message) => {
                      const isOwn =
                        message.senderId?._id?.toString() ===
                        user?._id?.toString();
                      return (
                        <div
                          key={message._id}
                          className={`flex ${
                            isOwn ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[80%] p-2 rounded-lg text-sm ${
                              isOwn
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-900"
                            }`}
                          >
                            <p className="font-medium">
                              {message.senderId?.firstName || "Support"}{" "}
                              {message.senderId?.lastName || ""}
                            </p>
                            <p>{message.content}</p>
                            <p
                              className={`text-xs mt-1 ${
                                isOwn ? "text-blue-100" : "text-gray-500"
                              }`}
                            >
                              {formatTime(message.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                <div className="p-3 border-t">
                  <div className="flex gap-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => {
                        console.log(
                          "ChatWidget: Message input changed:",
                          e.target.value
                        );
                        setNewMessage(e.target.value);
                      }}
                      onKeyPress={handleKeyPress}
                      placeholder={
                        user ? "Type a message..." : "Please log in to chat..."
                      }
                      className="flex-1"
                      disabled={!user || sendingMessage}
                    />
                    <Button
                      onClick={() => {
                        console.log("ChatWidget: Send button clicked");
                        handleSendMessage();
                      }}
                      size="icon"
                      disabled={!newMessage.trim() || !user || sendingMessage}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  {!user && (
                    <p className="text-xs text-red-500 mt-1 text-center">
                      Please log in to send messages
                    </p>
                  )}
                  {user && !isConnected && (
                    <p className="text-xs text-yellow-600 mt-1 text-center">
                      Using HTTP mode - messages may take longer
                    </p>
                  )}
                  {sendingMessage && (
                    <p className="text-xs text-blue-500 mt-1 text-center">
                      Sending message...
                    </p>
                  )}
                </div>
              </>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
}
