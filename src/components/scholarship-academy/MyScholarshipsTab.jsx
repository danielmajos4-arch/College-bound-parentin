
import React, { useState } from "react";
import { UserScholarship } from "@/api/entities";
import { SendEmail } from "@/api/integrations";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { BookmarkPlus, Search, Archive, Download, ExternalLink, Edit, Trash2, Calendar } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function MyScholarshipsTab({ savedScholarships, user, onDataChange }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [deadlineFilter, setDeadlineFilter] = useState("all");
    const [sortBy, setSortBy] = useState("deadline");
    const [selectedItems, setSelectedItems] = useState([]);

    const statusColors = {
        saved: "bg-gray-100 text-gray-800",
        in_progress: "bg-blue-100 text-blue-800",
        applied: "bg-green-100 text-green-800", 
        won: "bg-yellow-100 text-yellow-800",
        archived: "bg-gray-100 text-gray-500"
    };

    const filteredScholarships = savedScholarships
        .filter(item => {
            if (!item.scholarship) return false;
            if (statusFilter !== "all" && item.status !== statusFilter) return false;
            if (searchTerm && !item.scholarship.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
            if (deadlineFilter !== "all") {
                const deadline = new Date(item.custom_deadline_at || item.scholarship.deadline_at);
                const daysUntilDeadline = differenceInDays(deadline, new Date());
                if (deadlineFilter === "urgent" && daysUntilDeadline > 7) return false;
                if (deadlineFilter === "soon" && daysUntilDeadline > 30) return false;
            }
            return true;
        })
        .sort((a, b) => {
            const aDeadline = new Date(a.custom_deadline_at || a.scholarship.deadline_at);
            const bDeadline = new Date(b.custom_deadline_at || b.scholarship.deadline_at);
            switch (sortBy) {
                case "deadline": return aDeadline - bDeadline;
                case "amount": return (b.scholarship.amount_max || 0) - (a.scholarship.amount_max || 0);
                case "updated": return new Date(b.updated_date) - new Date(a.updated_date);
                default: return 0;
            }
        });

    const handleStatusChange = async (userScholarshipId, newStatus) => {
        try {
            await UserScholarship.update(userScholarshipId, { status: newStatus });
            onDataChange();
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    const handleBulkAction = async (action) => {
        try {
            for (const id of selectedItems) {
                if (action === 'archive') {
                    await UserScholarship.update(id, { status: 'archived' });
                } else if (action === 'delete') {
                    await UserScholarship.delete(id);
                }
            }
            setSelectedItems([]);
            onDataChange();
        } catch (error) {
            console.error("Error performing bulk action:", error);
        }
    };
    
    if (savedScholarships.length === 0) {
        return (
            <Card className="border-0 shadow-lg">
                <CardContent className="p-12 text-center">
                    <BookmarkPlus className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Scholarships Saved Yet</h3>
                    <p className="text-gray-600 mb-6">Use the "Search Scholarships" tab to find and save opportunities.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search saved scholarships..."
                                className="pl-10"
                            />
                        </div>
                        <div className="flex gap-2">
                             <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="saved">Saved</SelectItem>
                                    <SelectItem value="in_progress">In Progress</SelectItem>
                                    <SelectItem value="applied">Applied</SelectItem>
                                    <SelectItem value="won">Won</SelectItem>
                                    <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={sortBy} onValueChange={setSortBy}>
                                <SelectTrigger className="w-32"><SelectValue placeholder="Sort by" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="deadline">Deadline</SelectItem>
                                    <SelectItem value="amount">Amount</SelectItem>
                                    <SelectItem value="updated">Updated</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                     {selectedItems.length > 0 && (
                        <div className="flex items-center gap-2 pt-4 mt-4 border-t">
                             <span className="text-sm font-medium">{selectedItems.length} selected</span>
                            <Button variant="outline" size="sm" onClick={() => handleBulkAction('archive')}>
                                <Archive className="w-4 h-4 mr-1" /> Archive
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleBulkAction('delete')} className="text-red-600 hover:text-red-700">
                                <Trash2 className="w-4 h-4 mr-1" /> Delete
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="space-y-4">
                {filteredScholarships.map((item) => {
                    const scholarship = item.scholarship;
                    const deadline = new Date(item.custom_deadline_at || scholarship.deadline_at);
                    const daysLeft = differenceInDays(deadline, new Date());
                    const isUrgent = daysLeft <= 7;
                    const isPastDue = daysLeft < 0;
                    
                    return (
                        <Card key={item.id} className={`border-0 shadow-lg hover:shadow-xl transition-shadow ${isUrgent ? 'border-l-4 border-l-red-500' : ''}`}>
                            <CardContent className="p-6">
                                <div className="flex items-start gap-4">
                                    <Checkbox
                                        checked={selectedItems.includes(item.id)}
                                        onCheckedChange={(checked) => setSelectedItems(checked ? [...selectedItems, item.id] : selectedItems.filter(id => id !== item.id))}
                                    />
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between mb-2">
                                            <div>
                                                <h3 className="font-bold text-lg text-gray-900">{scholarship.title}</h3>
                                                <p className="text-gray-600 text-sm">{scholarship.sponsor} • {scholarship.award_amount_display}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge className={statusColors[item.status]}>{item.status.replace('_', ' ')}</Badge>
                                                <Badge variant={isPastDue ? "secondary" : isUrgent ? "destructive" : "outline"}>
                                                    <Calendar className="w-3 h-3 mr-1" />
                                                    {isPastDue ? 'Past Due' : `D-${daysLeft}`}
                                                </Badge>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="text-sm text-gray-500">Deadline: {format(deadline, 'MMM d, yyyy')}</div>
                                            <div className="flex items-center gap-2">
                                                <Select value={item.status} onValueChange={(value) => handleStatusChange(item.id, value)}>
                                                    <SelectTrigger className="w-32 h-8"><SelectValue /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="saved">Saved</SelectItem>
                                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                                        <SelectItem value="applied">Applied</SelectItem>
                                                        <SelectItem value="won">Won</SelectItem>
                                                        <SelectItem value="archived">Archived</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Button size="sm" asChild>
                                                    <a href={scholarship.link_url} target="_blank" rel="noopener noreferrer">
                                                        <ExternalLink className="w-4 h-4 mr-1" /> Apply
                                                    </a>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
