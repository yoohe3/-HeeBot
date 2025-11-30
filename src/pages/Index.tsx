import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { MessageCircle, Users, Zap } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/chat");
      }
    });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-8 max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 mb-4">
            <MessageCircle className="w-10 h-10 text-primary" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-foreground">
            실시간 채팅 앱
          </h1>
          
          <p className="text-xl text-muted-foreground">
            친구들과 빠르고 간편하게 소통하세요. 
            언제 어디서나 실시간으로 대화할 수 있습니다.
          </p>

          <div className="flex gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => navigate("/auth")}
              className="text-lg px-8 py-6"
            >
              시작하기
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/auth")}
              className="text-lg px-8 py-6"
            >
              로그인
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-24 max-w-5xl mx-auto">
          <div className="text-center space-y-4 p-6 rounded-2xl bg-card border border-border">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
              <MessageCircle className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">실시간 메시징</h3>
            <p className="text-muted-foreground">
              메시지를 보내면 즉시 상대방에게 전달됩니다
            </p>
          </div>

          <div className="text-center space-y-4 p-6 rounded-2xl bg-card border border-border">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
              <Users className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">친구 관리</h3>
            <p className="text-muted-foreground">
              친구들을 추가하고 대화를 시작하세요
            </p>
          </div>

          <div className="text-center space-y-4 p-6 rounded-2xl bg-card border border-border">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
              <Zap className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">빠른 속도</h3>
            <p className="text-muted-foreground">
              최적화된 성능으로 끊김 없는 대화를 즐기세요
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
