import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Send, User, Clock, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { getAdminSupportConversations, getAdminConversationMessages, sendAdminSupportReply } from '@/api/admin';
import { clearChatHistory } from '@/api/messages';

export function AdminSupport() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const response = await getAdminSupportConversations();
      setConversations(response.data.conversations);
    } catch (error) {
      console.error("Failed to load support conversations:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load support conversations",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      setLoading(true);
      const response = await getAdminConversationMessages(conversationId);
      setMessages(response.data.messages);
    } catch (error) {
      console.error("Failed to load messages:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load messages",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConversationSelect = (conversation) => {
    setSelectedConversation(conversation);
    loadMessages(conversation._id);
  };

  const handleSendReply = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const customerId = selectedConversation.customer[0]._id;
      await sendAdminSupportReply(selectedConversation._id, newMessage.trim(), customerId);
      setNewMessage('');
      loadMessages(selectedConversation._id);
      toast({
        title: "Success",
        description: "Reply sent successfully"
      });
    } catch (error) {
      console.error("Failed to send reply:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send reply",
        variant: "destructive"
      });
    }
  };

  const handleClearHistory = async () => {
    if (!selectedConversation) return;

    try {
      await clearChatHistory(selectedConversation._id);
      setMessages([]);
      setSelectedConversation(null);
      loadConversations();
      toast({
        title: "Success",
        description: "Chat history cleared successfully"
      });
    } catch (error) {
      console.error("Failed to clear chat history:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to clear chat history",
        variant: "destructive"
      });
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MessageCircle className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Customer Support</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Conversations List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Support Conversations</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[500px]">
              {loading ? (
                <div className="p-4 text-center">Loading conversations...</div>
              ) : conversations.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No support conversations yet</p>
                </div>
              ) : (
                <div className="space-y-2 p-3">
                  {conversations.map((conversation) => (
                    <div
                      key={conversation._id}
                      className={`p-3 rounded-lg border cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedConversation?._id === conversation._id ? 'bg-blue-50 border-blue-200' : 'bg-white'
                      }`}
                      onClick={() => handleConversationSelect(conversation)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <User className="h-4 w-4" />
                            <p className="text-sm font-medium truncate">
                              {conversation.customer[0]?.firstName} {conversation.customer[0]?.lastName}
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground truncate mb-1">
                            {conversation.customer[0]?.companyName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {conversation.lastMessage.content}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span className="text-xs text-muted-foreground">
                              {formatTime(conversation.lastMessage.createdAt)}
                            </span>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            {conversation.messageCount} msgs
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Messages */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">
              {selectedConversation ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    <span>
                      {selectedConversation.customer[0]?.firstName} {selectedConversation.customer[0]?.lastName}
                    </span>
                    <Badge variant="outline">
                      {selectedConversation.customer[0]?.companyName}
                    </Badge>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearHistory}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear History
                  </Button>
                </div>
              ) : (
                'Select a conversation'
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex flex-col h-[500px]">
            {selectedConversation ? (
              <>
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {messages.map((message) => {
                      const isAdmin = message.senderId.email?.includes('admin') ||
                                     message.senderId.email === 'admin@ritzclothing.com';
                      return (
                        <div
                          key={message._id}
                          className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] p-3 rounded-lg ${
                              isAdmin
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-medium">
                                {isAdmin ? 'Admin' : `${message.senderId.firstName} ${message.senderId.lastName}`}
                              </span>
                            </div>
                            <p className="text-sm">{message.content}</p>
                            <p className={`text-xs mt-2 ${
                              isAdmin ? 'text-blue-100' : 'text-gray-500'
                            }`}>
                              {formatTime(message.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>

                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendReply();
                        }
                      }}
                      placeholder="Type your reply..."
                      className="flex-1"
                    />
                    <Button
                      onClick={handleSendReply}
                      disabled={!newMessage.trim()}
                      size="icon"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Select a conversation to view messages</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}