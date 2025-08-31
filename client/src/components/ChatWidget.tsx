import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { MessageCircle, Send, X, Minimize2, Maximize2, Plus } from 'lucide-react';
import { useChat } from '@/contexts/ChatContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';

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
    loadConversations
  } = useChat();
  const { toast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  console.log('ChatWidget: Rendering with state:', {
    unreadCount,
    isConnected,
    conversationsLength: conversations.length,
    activeConversation,
    isOpen,
    isMinimized,
    userExists: !!user,
    userId: user?._id,
    messagesLength: messages.length,
    sendingMessage
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mark messages as read when conversation is opened
  useEffect(() => {
    if (activeConversation && isOpen && !isMinimized) {
      console.log('ChatWidget: Marking messages as read for conversation:', activeConversation);
      markAsRead(activeConversation);
    }
  }, [activeConversation, isOpen, isMinimized, markAsRead]);

  const startNewConversation = () => {
    console.log('ChatWidget: Starting new conversation with support');
    console.log('ChatWidget: User state:', { user: !!user, userId: user?._id });

    if (!user) {
      console.error('ChatWidget: No user found');
      toast({
        title: "Error",
        description: "Please log in to start a conversation",
        variant: "destructive"
      });
      return;
    }

    // Generate a conversation ID for support chat
    const supportConversationId = `support_${user._id}_${Date.now()}`;
    console.log('ChatWidget: Generated support conversation ID:', supportConversationId);

    setActiveConversation(supportConversationId);
  };

  const handleSendMessage = async () => {
    console.log('ChatWidget: handleSendMessage called with:', {
      newMessage: newMessage.trim(),
      activeConversation,
      isConnected,
      user: !!user,
      sendingMessage
    });

    if (!newMessage.trim() || sendingMessage) {
      console.log('ChatWidget: Empty message or already sending, not sending');
      return;
    }

    if (!activeConversation) {
      console.log('ChatWidget: No active conversation, starting new one');
      startNewConversation();
      return;
    }

    if (!isConnected) {
      console.error('ChatWidget: Socket not connected, cannot send message');
      toast({
        title: "Connection Error",
        description: "Chat is currently offline. Please try again later.",
        variant: "destructive"
      });
      return;
    }

    setSendingMessage(true);

    try {
      // For now, use a placeholder admin ID - this should be replaced with actual admin user ID
      const messageData = {
        receiverId: 'admin-support-user', // This needs to be a real admin user ID
        content: newMessage.trim(),
        conversationId: activeConversation,
        messageType: 'text'
      };

      console.log('ChatWidget: Sending message:', messageData);
      sendMessage(messageData);
      setNewMessage('');
    } catch (error: any) {
      console.error('ChatWidget: Error sending message:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive"
      });
    } finally {
      setSendingMessage(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getOtherParticipant = (conversation: any) => {
    if (!user) return null;

    const sender = conversation.sender?.[0];
    const receiver = conversation.receiver?.[0];

    return sender?._id === user._id ? receiver : sender;
  };

  const handleConversationSelect = (conversationId: string) => {
    console.log('ChatWidget: Selecting conversation:', conversationId);
    setActiveConversation(conversationId);

    // Find the conversation and mark as read
    const conversation = conversations.find(conv => conv._id === conversationId);
    if (conversation && conversation.unreadCount > 0) {
      markAsRead(conversationId);
      // Refresh conversations to update unread count
      setTimeout(() => {
        loadConversations();
      }, 500);
    }
  };

  console.log('ChatWidget: Render decision - isOpen:', isOpen);

  if (!isOpen) {
    console.log('ChatWidget: Rendering closed state');
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => {
            console.log('ChatWidget: Opening chat widget');
            setIsOpen(true);
          }}
          className="relative h-14 w-14 rounded-full shadow-lg"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs bg-red-500">
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </div>
    );
  }

  console.log('ChatWidget: Rendering open state with activeConversation:', activeConversation);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className={`w-80 shadow-xl transition-all duration-300 ${
        isMinimized ? 'h-14' : 'h-96'
      }`}>
        <CardHeader className="flex flex-row items-center justify-between p-3 bg-blue-600 text-white rounded-t-lg">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            {activeConversation ? 'Chat' : 'Messages'}
            {!isConnected && (
              <Badge variant="secondary" className="text-xs bg-red-600">
                Offline
              </Badge>
            )}
            {isConnected && (
              <Badge variant="secondary" className="text-xs bg-green-600">
                Online
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-white hover:bg-blue-700"
              onClick={() => {
                console.log('ChatWidget: Toggling minimize state from', isMinimized, 'to', !isMinimized);
                setIsMinimized(!isMinimized);
              }}
            >
              {isMinimized ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-white hover:bg-blue-700"
              onClick={() => {
                console.log('ChatWidget: Closing chat widget');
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
              // Conversations list
              <ScrollArea className="flex-1 p-3">
                {conversations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm mb-3">No conversations yet</p>
                    <Button
                      onClick={() => {
                        console.log('ChatWidget: Start Chat button clicked');
                        startNewConversation();
                      }}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                      disabled={!isConnected}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Start Chat with Support
                    </Button>
                    {!isConnected && (
                      <p className="text-xs text-red-500 mt-2">Chat is currently offline</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Conversations</span>
                      <Button
                        onClick={() => {
                          console.log('ChatWidget: New conversation button clicked');
                          startNewConversation();
                        }}
                        size="sm"
                        variant="outline"
                        disabled={!isConnected}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        New
                      </Button>
                    </div>
                    {conversations.map((conversation) => {
                      const otherParticipant = getOtherParticipant(conversation);
                      return (
                        <div
                          key={conversation._id}
                          className={`p-2 rounded-lg border cursor-pointer hover:bg-gray-50 transition-colors ${
                            activeConversation === conversation._id ? 'bg-blue-50 border-blue-200' : 'bg-white'
                          }`}
                          onClick={() => handleConversationSelect(conversation._id)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {otherParticipant?.firstName} {otherParticipant?.lastName}
                                {otherParticipant?.companyName && ` (${otherParticipant.companyName})`}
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
              // Active conversation
              <>
                <div className="p-2 border-b flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      console.log('ChatWidget: Going back to conversations list');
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
                        <p className="text-sm">Start your conversation with our support team</p>
                      </div>
                    )}
                    {messages.map((message) => {
                      const isOwn = message.senderId._id === user?._id;
                      return (
                        <div
                          key={message._id}
                          className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] p-2 rounded-lg text-sm ${
                              isOwn
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <p>{message.content}</p>
                            <p className={`text-xs mt-1 ${
                              isOwn ? 'text-blue-100' : 'text-gray-500'
                            }`}>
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
                        console.log('ChatWidget: Message input changed:', e.target.value);
                        setNewMessage(e.target.value);
                      }}
                      onKeyPress={handleKeyPress}
                      placeholder={isConnected ? "Type a message..." : "Chat is offline..."}
                      className="flex-1"
                      disabled={!isConnected || sendingMessage}
                    />
                    <Button
                      onClick={() => {
                        console.log('ChatWidget: Send button clicked');
                        handleSendMessage();
                      }}
                      size="icon"
                      disabled={!newMessage.trim() || !isConnected || sendingMessage}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  {!isConnected && (
                    <p className="text-xs text-red-500 mt-1 text-center">
                      Connection lost. Trying to reconnect...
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