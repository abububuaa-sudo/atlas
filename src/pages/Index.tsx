import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, LogOut, Target, TrendingUp } from "lucide-react";
import ProfileForm from "@/components/ProfileForm";
import InternshipTable from "@/components/InternshipTable";

interface Internship {
  id: string;
  company: string;
  role: string;
  role_url: string | null;
  location: string;
  skills_required: string[];
  probability: number;
  status?: string;
}

const Index = () => {
  const [user, setUser] = useState<any>(null);
  const [profileComplete, setProfileComplete] = useState(false);
  const [topInternships, setTopInternships] = useState<Internship[]>([]);
  const [calculating, setCalculating] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (!session) {
        navigate("/auth");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  const calculateTopInternships = async () => {
    if (!user) return;
    
    setCalculating(true);
    try {
      // Record the calculation click
      await supabase.from("calc_clicks").insert({
        user_id: user.id,
        price_usd: 5.00,
      });

      // Get user profile for ranking
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      // Get all internships for 2026
      const { data: internships } = await supabase
        .from("internships")
        .select("*")
        .eq("target_year", 2026);

      // Get user's existing applications
      const { data: applications } = await supabase
        .from("applications")
        .select("*")
        .eq("user_id", user.id);

      const appMap = new Map(applications?.map(app => [app.internship_id, app.status]) || []);

      // Simple heuristic: calculate probability based on specialty match and random factor
      const rankedInternships = (internships || []).map((internship) => {
        let probability = 50; // base probability

        // Check if user's specialty matches any required skills
        const specialty = profile?.specialty.toLowerCase() || "";
        const hasMatchingSkill = internship.skills_required?.some((skill: string) =>
          specialty.includes(skill.toLowerCase()) || skill.toLowerCase().includes(specialty)
        );

        if (hasMatchingSkill) {
          probability += 20;
        }

        // Add GPA bonus if available
        if (profile?.gpa && profile.gpa >= 3.5) {
          probability += 10;
        }

        // Add random factor for variety
        probability += Math.floor(Math.random() * 20);
        probability = Math.min(95, probability);

        return {
          ...internship,
          probability,
          status: appMap.get(internship.id),
        };
      });

      // Sort by probability and get top 10
      const top10 = rankedInternships
        .sort((a, b) => b.probability - a.probability)
        .slice(0, 10);

      setTopInternships(top10);
      setShowResults(true);

      toast({
        title: "Calculation complete!",
        description: "Your top 10 internship matches are ready.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setCalculating(false);
    }
  };

  const refreshResults = async () => {
    if (!user || !showResults) return;

    // Get user's existing applications
    const { data: applications } = await supabase
      .from("applications")
      .select("*")
      .eq("user_id", user.id);

    const appMap = new Map(applications?.map(app => [app.internship_id, app.status]) || []);

    // Update status in existing results
    setTopInternships(prev =>
      prev.map(internship => ({
        ...internship,
        status: appMap.get(internship.id),
      }))
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Target className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Internship Matcher</h1>
          </div>
          <Button variant="ghost" onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        <ProfileForm
          userId={user.id}
          onProfileComplete={() => setProfileComplete(true)}
        />

        {profileComplete && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-accent" />
                <CardTitle>Calculate Your Top Matches</CardTitle>
              </div>
              <CardDescription>
                Get your personalized top 10 internship recommendations based on your profile
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={calculateTopInternships}
                disabled={calculating}
                size="lg"
                className="w-full md:w-auto"
              >
                {calculating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Calculating...
                  </>
                ) : (
                  "Calculate Top 10 Internships"
                )}
              </Button>
              <p className="text-sm text-muted-foreground mt-2">
                Cost: $5.00 per calculation
              </p>
            </CardContent>
          </Card>
        )}

        {showResults && topInternships.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Top 10 Matches</CardTitle>
              <CardDescription>
                Based on your profile, here are your best internship opportunities for 2026
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InternshipTable
                internships={topInternships}
                userId={user.id}
                onStatusChange={refreshResults}
              />
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default Index;
