import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { MessageCircle } from "lucide-react";

interface User {
  id: string;
  username: string;
  avatar_url: string | null;
  status: string | null;
}

interface UserListProps {
  currentUserId: string;
  onSelectUser: (chatId: string) => void;
}

const UserList = ({ currentUserId, onSelectUser }: UserListProps) => {
  const [users, setUsers] = useState<User[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .neq("id", currentUserId);

      if (data) {
        setUsers(data);
      }
    };

    fetchUsers();
  }, [currentUserId]);

  const handleStartChat = async (userId: string) => {
    // Check if chat already exists
    const { data: existingParticipants } = await supabase
      .from("chat_participants")
      .select("chat_id")
      .eq("user_id", currentUserId);

    if (existingParticipants) {
      for (const participant of existingParticipants) {
        const { data: otherParticipant } = await supabase
          .from("chat_participants")
          .select("chat_id")
          .eq("chat_id", participant.chat_id)
          .eq("user_id", userId)
          .single();

        if (otherParticipant) {
          onSelectUser(participant.chat_id);
          return;
        }
      }
    }

    // Create new chat
    const { data: newChat, error: chatError } = await supabase
      .from("chats")
      .insert({})
      .select()
      .single();

    if (chatError || !newChat) {
      toast({
        variant: "destructive",
        title: "채팅 생성 실패",
        description: chatError?.message,
      });
      return;
    }

    // Add participants
    const { error: participantError } = await supabase
      .from("chat_participants")
      .insert([
        { chat_id: newChat.id, user_id: currentUserId },
        { chat_id: newChat.id, user_id: userId },
      ]);

    if (participantError) {
      toast({
        variant: "destructive",
        title: "채팅 생성 실패",
        description: participantError.message,
      });
      return;
    }

    onSelectUser(newChat.id);
  };

  return (
    <ScrollArea className="flex-1">
      <div className="p-2 space-y-1">
        <h3 className="px-3 py-2 text-sm font-semibold text-muted-foreground">사용자 목록</h3>
        {users.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>다른 사용자가 없습니다</p>
          </div>
        ) : (
          users.map((user) => (
            <div
              key={user.id}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.username}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-primary font-semibold">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{user.username}</h3>
                <p className="text-sm text-muted-foreground truncate">
                  {user.status || "온라인"}
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => handleStartChat(user.id)}
                className="flex-shrink-0"
              >
                <MessageCircle className="h-5 w-5" />
              </Button>
            </div>
          ))
        )}
      </div>
    </ScrollArea>
  );
};

export default UserList;
