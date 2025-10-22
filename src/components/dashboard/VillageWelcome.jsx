
import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Users,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";

export default function VillageWelcome({ user }) {
  const [newMembers, setNewMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadNewMembers = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch 5 most recent users to account for filtering out the current user
      const recentMembers = await User.list('-created_date', 5);

      // Filter out the current user and take the first 4
      const otherMembers = recentMembers.filter(member => member.id !== user?.id);
      setNewMembers(otherMembers.slice(0, 4));

    } catch (error) {
      console.error("Error loading new members:", error);
    }
    setIsLoading(false);
  }, [user?.id]); // Depend on user?.id to refetch if the current user changes

  useEffect(() => {
    loadNewMembers();
  }, [loadNewMembers]);

  const MemberCard = ({ member }) => (
    <Card className="hover:shadow-lg transition-all duration-200 card-hover h-full">
        <CardContent className="p-4">
            <div className="flex items-start gap-3">
                <Avatar className="w-12 h-12 flex-shrink-0">
                    <AvatarImage src={member.avatar_url} alt={member.full_name} />
                    <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm">
                        {member.first_name?.[0]}{member.last_name?.[0]}
                    </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-sm truncate">
                        {member.full_name}
                    </h4>
                    <div className="flex flex-wrap gap-1 mt-1 mb-2">
                        <Badge variant="secondary" className="text-xs">
                            {member.user_role}
                        </Badge>
                    </div>
                    
                    <div className="flex gap-2 mt-3">
                        <Button size="sm" className="bg-accent hover:bg-accent-light text-white flex-1">
                            <MessageCircle className="w-3 h-3 mr-1" />
                            Connect
                        </Button>
                    </div>
                </div>
            </div>
        </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <Card className="shadow-brand border-0 rounded-brand-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-600" />
                    Welcome To The Village
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Array(4).fill(0).map((_, i) => (
                        <div key={i} className="animate-pulse">
                            <div className="flex items-start gap-3">
                                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                                <div className="flex-1">
                                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card className="shadow-brand border-0 rounded-brand-lg">
        <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
                <CardTitle className="text-2xl font-semibold leading-none tracking-tight flex items-center gap-2">
                    Welcome To The Village
                </CardTitle>
                <Link to={createPageUrl("TheVillageDirectory")}>
                    <Button variant="outline" size="sm">
                        View All
                        <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                </Link>
            </div>
            <p className="text-gray-600 text-sm">Connect with members who recently joined our community</p>
        </CardHeader>
        <CardContent>
            {newMembers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {newMembers.map((member, index) => (
                        <motion.div
                            key={member.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <MemberCard member={member} />
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-8 text-gray-500">
                    <p>No new members to feature at the moment.</p>
                    <p className="text-sm mt-1">Check back later to connect with new members!</p>
                </div>
            )}
        </CardContent>
    </Card>
  );
}
