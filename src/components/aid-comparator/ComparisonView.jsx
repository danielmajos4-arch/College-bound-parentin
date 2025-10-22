import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DollarSign, TrendingUp, Award } from "lucide-react";

export default function ComparisonView({ aidLetters = [] }) {
    if (!aidLetters || aidLetters.length === 0) {
        return (
            <Card>
                <CardContent className="p-8 text-center">
                    <Award className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">No Aid Letters to Compare</h3>
                    <p className="text-gray-600">Add your financial aid letters to see a detailed comparison.</p>
                </CardContent>
            </Card>
        );
    }

    const bestNetCost = Math.min(...aidLetters.map(letter => letter.net_cost_usd || 0));
    const bestTotalAid = Math.max(...aidLetters.map(letter => 
        (letter.grants_usd || 0) + (letter.scholarships_usd || 0)
    ));

    return (
        <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Best Net Cost</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            ${bestNetCost.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {aidLetters.find(l => l.net_cost_usd === bestNetCost)?.college_name}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Highest Total Aid</CardTitle>
                        <Award className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">
                            ${bestTotalAid.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Free money (grants + scholarships)
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Schools Compared</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {aidLetters.length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Aid packages analyzed
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Comparison Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Detailed Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>College</TableHead>
                                    <TableHead className="text-right">Cost of Attendance</TableHead>
                                    <TableHead className="text-right">Grants</TableHead>
                                    <TableHead className="text-right">Scholarships</TableHead>
                                    <TableHead className="text-right">Work Study</TableHead>
                                    <TableHead className="text-right">Loans</TableHead>
                                    <TableHead className="text-right font-bold">Net Cost</TableHead>
                                    <TableHead>Value Score</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {aidLetters.map((letter, index) => {
                                    const totalAid = (letter.grants_usd || 0) + (letter.scholarships_usd || 0);
                                    const aidPercentage = letter.coa_usd > 0 ? (totalAid / letter.coa_usd) * 100 : 0;
                                    const isBestNetCost = letter.net_cost_usd === bestNetCost;
                                    const isBestAid = totalAid === bestTotalAid;
                                    
                                    return (
                                        <TableRow key={letter.id || index} className={isBestNetCost ? "bg-green-50" : ""}>
                                            <TableCell className="font-medium">
                                                <div>
                                                    {letter.college_name}
                                                    <div className="flex gap-1 mt-1">
                                                        {isBestNetCost && (
                                                            <Badge className="bg-green-100 text-green-800 text-xs">
                                                                Best Value
                                                            </Badge>
                                                        )}
                                                        {isBestAid && (
                                                            <Badge className="bg-blue-100 text-blue-800 text-xs">
                                                                Most Aid
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                ${(letter.coa_usd || 0).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right text-green-600">
                                                ${(letter.grants_usd || 0).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right text-blue-600">
                                                ${(letter.scholarships_usd || 0).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                ${(letter.work_study_usd || 0).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right text-orange-600">
                                                ${(letter.loans_usd || 0).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right font-bold text-lg">
                                                ${(letter.net_cost_usd || 0).toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Progress value={aidPercentage} className="w-16 h-2" />
                                                    <span className="text-sm text-gray-500">
                                                        {aidPercentage.toFixed(0)}%
                                                    </span>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Analysis & Recommendations */}
            <Card>
                <CardHeader>
                    <CardTitle>Analysis & Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {aidLetters.length > 1 && (
                            <div className="p-4 bg-blue-50 rounded-lg">
                                <h4 className="font-semibold text-blue-900 mb-2">Financial Comparison Insights</h4>
                                <ul className="text-sm text-blue-800 space-y-1">
                                    <li>• The most affordable option saves you ${((Math.max(...aidLetters.map(l => l.net_cost_usd)) - bestNetCost)).toLocaleString()} compared to the most expensive.</li>
                                    <li>• Consider the total debt you'll graduate with, not just the first-year cost.</li>
                                    <li>• Factor in location, program quality, and career outcomes when making your decision.</li>
                                </ul>
                            </div>
                        )}
                        
                        {aidLetters.some(l => (l.loans_usd || 0) > 20000) && (
                            <div className="p-4 bg-yellow-50 rounded-lg">
                                <h4 className="font-semibold text-yellow-900 mb-2">High Debt Warning</h4>
                                <p className="text-sm text-yellow-800">
                                    Some options include significant loan amounts. Consider the long-term impact of student debt on your financial future.
                                </p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}