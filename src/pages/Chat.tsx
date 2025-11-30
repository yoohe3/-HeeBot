import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Send, LogOut, Users, MessageCircle } from "lucide-react";
import ChatList from "@/components/chat/ChatList";
import ChatMessages from "@/components/chat/ChatMessages";
import UserList from "@/components/chat/UserList";

interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
  status: string | null;
}

const Chat = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [showUserList, setShowUserList] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (profile) {
        setCurrentUser(profile);
      }
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: "로그아웃되었습니다",
    });
  };

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-80 border-r border-border flex flex-col bg-card">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">{currentUser.username}</h2>
              <p className="text-xs text-muted-foreground">{currentUser.status}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowUserList(!showUserList)}
              className="hover:bg-accent"
            >
              <Users className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              className="hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Chat or User List */}
        {showUserList ? (
          <UserList
            currentUserId={currentUser.id}
            onSelectUser={(chatId) => {
              setSelectedChat(chatId);
              setShowUserList(false);
            }}
          />
        ) : (
          <ChatList
            currentUserId={currentUser.id}
            selectedChat={selectedChat}
            onSelectChat={setSelectedChat}
          />
        )}
      </div>

      {/* Main Chat Area */}
      {selectedChat ? (
        <ChatMessages
          chatId={selectedChat}
          currentUserId={currentUser.id}
          messagesEndRef={messagesEndRef}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <div className="text-center space-y-2">
            <MessageCircle className="w-16 h-16 mx-auto opacity-50" />
            <p className="text-lg">대화를 선택하거나 새로운 채팅을 시작하세요</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
