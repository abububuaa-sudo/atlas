import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { ExternalLink, CheckCircle2, Calendar, Award, XCircle } from "lucide-react";

interface Internship {
  id: string;
  company: string;
  role: string;
  role_url: string | null;
  location: string;
  probability: number;
  status?: string;
}

interface InternshipTableProps {
  internships: Internship[];
  userId: string;
  onStatusChange: () => void;
}

const InternshipTable = ({ internships, userId, onStatusChange }: InternshipTableProps) => {
  const [loading, setLoading] = useState<string | null>(null);
  const { toast } = useToast();

  const handleStatusChange = async (internshipId: string, status: string) => {
    setLoading(internshipId);
    try {
      const { error } = await supabase
        .from("applications")
        .upsert({
          user_id: userId,
          internship_id: internshipId,
          status,
        });

      if (error) throw error;

      toast({
        title: "Status updated",
        description: `Application marked as ${status}`,
      });
      onStatusChange();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "submitted":
        return "bg-primary/10 text-primary border-primary/20";
      case "interview":
        return "bg-warning/10 text-warning border-warning/20";
      case "offer":
        return "bg-success/10 text-success border-success/20";
      case "reject":
        return "bg-destructive/10 text-destructive border-destructive/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getProbabilityColor = (probability: number) => {
    if (probability >= 80) return "text-success";
    if (probability >= 60) return "text-warning";
    return "text-muted-foreground";
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[200px]">Company</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="text-center">Probability</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {internships.map((internship) => (
            <TableRow key={internship.id}>
              <TableCell className="font-medium">{internship.company}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span>{internship.role}</span>
                  {internship.role_url && (
                    <a
                      href={internship.role_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:text-primary/80"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </TableCell>
              <TableCell>{internship.location}</TableCell>
              <TableCell className="text-center">
                <span className={`font-semibold ${getProbabilityColor(internship.probability)}`}>
                  {internship.probability}%
                </span>
              </TableCell>
              <TableCell className="text-center">
                {internship.status ? (
                  <Badge variant="outline" className={getStatusColor(internship.status)}>
                    {internship.status}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground text-sm">No status</span>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleStatusChange(internship.id, "submitted")}
                    disabled={loading === internship.id}
                    title="Mark as Submitted"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleStatusChange(internship.id, "interview")}
                    disabled={loading === internship.id}
                    title="Mark as Interview"
                  >
                    <Calendar className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleStatusChange(internship.id, "offer")}
                    disabled={loading === internship.id}
                    title="Mark as Offer"
                  >
                    <Award className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleStatusChange(internship.id, "reject")}
                    disabled={loading === internship.id}
                    title="Mark as Rejected"
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default InternshipTable;
