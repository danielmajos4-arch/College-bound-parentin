import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';

const PROFESSIONAL_ORGANIZATIONS = [
    "National Society of Black Engineers (NSBE)",
    "Society of Women Engineers (SWE)",
    "American Medical Association (AMA)",
    "National Association of Black Accountants (NABA)",
    "Association for Computing Machinery (ACM)",
    "American Bar Association (ABA)",
    "National Society of Professional Engineers (NSPE)",
    "Institute of Electrical and Electronics Engineers (IEEE)",
    "American Institute of Architects (AIA)",
    "American Chemical Society (ACS)",
    "National Education Association (NEA)",
    "Society for Human Resource Management (SHRM)",
    "American Marketing Association (AMA)",
    "Financial Planning Association (FPA)",
    "American Institute of CPAs (AICPA)",
    "Project Management Institute (PMI)",
    "National Association of Realtors (NAR)",
    "American Psychological Association (APA)",
    "American Nurses Association (ANA)",
    "American Society of Civil Engineers (ASCE)",
    "Other Professional Organization"
];

export default function ProfessionalOrgSelector({ value = [], onChange }) {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState(value || []);

    const handleToggle = (org) => {
        const newSelected = selected.includes(org)
            ? selected.filter(o => o !== org)
            : [...selected, org];
        setSelected(newSelected);
    };

    const handleSave = () => {
        onChange(selected);
        setOpen(false);
    };

    const handleRemove = (org) => {
        const newSelected = selected.filter(o => o !== org);
        setSelected(newSelected);
        onChange(newSelected);
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
                {selected.map((org) => (
                    <Badge key={org} variant="secondary" className="pr-1">
                        {org}
                        <button
                            type="button"
                            onClick={() => handleRemove(org)}
                            className="ml-2 hover:bg-gray-300 rounded-full p-0.5"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </Badge>
                ))}
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button type="button" variant="outline" className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        {selected.length === 0 ? 'Select Professional Organizations' : 'Add More Organizations'}
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh]">
                    <DialogHeader>
                        <DialogTitle>Select Professional Organizations</DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="h-[400px] pr-4">
                        <div className="space-y-3">
                            {PROFESSIONAL_ORGANIZATIONS.map((org) => (
                                <div key={org} className="flex items-center space-x-3">
                                    <Checkbox
                                        id={`org-${org}`}
                                        checked={selected.includes(org)}
                                        onCheckedChange={() => handleToggle(org)}
                                    />
                                    <label
                                        htmlFor={`org-${org}`}
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                                    >
                                        {org}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="button" onClick={handleSave}>
                            Save Selection
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}