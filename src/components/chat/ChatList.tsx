import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";

interface Chat {
  id: string;
  updated_at: string;
  other_user?: {
    username: string;
    avatar_url: string | null;
  };
  last_message?: {
    content: string;
    created_at: string;
  };
}

interface ChatListProps {
  currentUserId: string;
  selectedChat: string | null;
  onSelectChat: (chatId: string) => void;
}

const ChatList = ({ currentUserId, selectedChat, onSelectChat }: ChatListProps) => {
  const [chats, setChats] = useState<Chat[]>([]);

  useEffect(() => {
    const fetchChats = async () => {
      const { data: participants } = await supabase
        .from("chat_participants")
        .select(`
          chat_id,
          chats (
            id,
            updated_at
          )
        `)
        .eq("user_id", currentUserId);

      if (!participants) return;

      const chatData = await Promise.all(
        participants.map(async (p: any) => {
          const chatId = p.chat_id;

          // Get other participant
          const { data: otherParticipants } = await supabase
            .from("chat_participants")
            .select("user_id, profiles(username, avatar_url)")
            .eq("chat_id", chatId)
            .neq("user_id", currentUserId);

          // Get last message
          const { data: messages } = await supabase
            .from("messages")
            .select("content, created_at")
            .eq("chat_id", chatId)
            .order("created_at", { ascending: false })
            .limit(1);

          return {
            id: chatId,
            updated_at: p.chats.updated_at,
            other_user: otherParticipants?.[0]?.profiles,
            last_message: messages?.[0],
          };
        })
      );

      setChats(chatData.sort((a, b) => 
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      ));
    };

    fetchChats();

    const channel = supabase
      .channel("chat_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
        },
        () => {
          fetchChats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUserId]);

  return (
    <ScrollArea className="flex-1">
      <div className="p-2 space-y-1">
        {chats.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>채팅이 없습니다</p>
            <p className="text-sm mt-2">새 대화를 시작하세요!</p>
          </div>
        ) : (
          chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              className={`w-full p-3 rounded-lg text-left hover:bg-accent transition-colors ${
                selectedChat === chat.id ? "bg-accent" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  {chat.other_user?.avatar_url ? (
                    <img
                      src={chat.other_user.avatar_url}
                      alt={chat.other_user.username}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-primary font-semibold">
                      {chat.other_user?.username.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-semibold truncate">
                      {chat.other_user?.username || "Unknown"}
                    </h3>
                    {chat.last_message && (
                      <span className="text-xs text-muted-foreground ml-2">
                        {formatDistanceToNow(new Date(chat.last_message.created_at), {
                          addSuffix: true,
                          locale: ko,
                        })}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {chat.last_message?.content || "메시지가 없습니다"}
                  </p>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </ScrollArea>
  );
};

export default ChatList;
