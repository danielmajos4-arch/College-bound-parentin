
import React, { useState, useEffect, useCallback } from 'react';
import { Institution } from '@/api/entities';
import { MetricsIPEDS } from '@/api/entities';
import { MetricsScorecard } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    MapPin, 
    ExternalLink, 
    DollarSign, 
    GraduationCap, 
    Users, 
    TrendingUp,
    Calendar,
    Info
} from 'lucide-react';
import { useParams } from 'react-router-dom';

export default function CollegeDetail() {
    const { unitid } = useParams();
    const [institution, setInstitution] = useState(null);
    const [ipedsMetrics, setIpedsMetrics] = useState([]);
    const [scorecardMetrics, setScorecardMetrics] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadCollegeData = useCallback(async () => {
        setIsLoading(true);
        try {
            const institutionData = await Institution.get(unitid);
            setInstitution(institutionData);

            // Load IPEDS metrics (latest 5 years)
            const ipedsData = await MetricsIPEDS.filter(
                { unitid: parseInt(unitid) },
                '-year',
                5
            );
            setIpedsMetrics(ipedsData);

            // Load latest Scorecard metrics
            const scorecardData = await MetricsScorecard.filter(
                { unitid: parseInt(unitid) },
                '-snapshot_at',
                1
            );
            setScorecardMetrics(scorecardData[0] || null);

        } catch (error) {
            console.error('Error loading college data:', error);
        }
        setIsLoading(false);
    }, [unitid]);

    useEffect(() => {
        loadCollegeData();
    }, [loadCollegeData]);

    const formatCurrency = (amount) => {
        if (!amount) return 'N/A';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatPercentage = (value) => {
        if (!value) return 'N/A';
        return `${(value * 100).toFixed(1)}%`;
    };

    const getControlColor = (control) => {
        switch (control) {
            case 'Public': return 'bg-blue-100 text-blue-800';
            case 'Private nonprofit': return 'bg-green-100 text-green-800';
            case 'Private for-profit': return 'bg-orange-100 text-orange-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                    <div className="grid md:grid-cols-3 gap-4">
                        <div className="h-32 bg-gray-200 rounded"></div>
                        <div className="h-32 bg-gray-200 rounded"></div>
                        <div className="h-32 bg-gray-200 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!institution) {
        return (
            <div className="p-8 text-center">
                <h2 className="text-xl font-semibold text-gray-900">College not found</h2>
                <p className="text-gray-600">The requested college could not be found.</p>
            </div>
        );
    }

    const latestIPEDS = ipedsMetrics[0];

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* College Header */}
            <Card className="border-0 shadow-lg">
                <CardContent className="p-8">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <h1 className="text-3xl font-bold text-gray-900">{institution.name}</h1>
                                <Badge className={getControlColor(institution.control)}>
                                    {institution.control}
                                </Badge>
                                <Badge variant="outline">{institution.level}</Badge>
                            </div>
                            
                            <div className="flex items-center gap-6 text-gray-600">
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4" />
                                    {institution.city}, {institution.state} {institution.zip}
                                </div>
                                {institution.website && (
                                    <a 
                                        href={institution.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                        Official Website
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Map would go here if coordinates available */}
                        {institution.latitude && institution.longitude && (
                            <div className="w-48 h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                                <MapPin className="w-8 h-8 text-gray-500" />
                                <span className="text-sm text-gray-600 ml-2">Map View</span>
                            </div>
                        )}
                    </div>

                    {/* Quick Stats */}
                    <div className="grid md:grid-cols-4 gap-6">
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <DollarSign className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">In-State Tuition</p>
                            <p className="text-xl font-bold text-blue-800">
                                {formatCurrency(latestIPEDS?.tuition_in_state)}
                            </p>
                        </div>
                        
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                            <GraduationCap className="w-8 h-8 text-green-600 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">Graduation Rate</p>
                            <p className="text-xl font-bold text-green-800">
                                {formatPercentage(latestIPEDS?.grad_rate_150)}
                            </p>
                        </div>
                        
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                            <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">Total Enrollment</p>
                            <p className="text-xl font-bold text-purple-800">
                                {latestIPEDS?.enrollment_total?.toLocaleString() || 'N/A'}
                            </p>
                        </div>
                        
                        <div className="text-center p-4 bg-orange-50 rounded-lg">
                            <TrendingUp className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">Median Earnings</p>
                            <p className="text-xl font-bold text-orange-800">
                                {formatCurrency(scorecardMetrics?.earnings_median_10yr)}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="overview" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="costs">Costs & Aid</TabsTrigger>
                    <TabsTrigger value="academics">Academics</TabsTrigger>
                    <TabsTrigger value="outcomes">Outcomes</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                    <div className="grid md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Institution Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">UNITID:</span>
                                    <span className="font-medium">{institution.unitid}</span>
                                </div>
                                {institution.opeid && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">OPEID:</span>
                                        <span className="font-medium">{institution.opeid}</span>
                                    </div>
                                )}
                                {institution.carnegie_classification && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Carnegie:</span>
                                        <span className="font-medium">{institution.carnegie_classification}</span>
                                    </div>
                                )}
                                {institution.religious_affiliation && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Religious:</span>
                                        <span className="font-medium">{institution.religious_affiliation}</span>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Phone:</span>
                                    <span className="font-medium">{institution.phone || 'N/A'}</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Data Sources</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-blue-600" />
                                        <span className="text-gray-600">IPEDS Data</span>
                                    </div>
                                    <Badge variant="outline">
                                        {institution.last_ipeds_year_loaded || 'Not loaded'}
                                    </Badge>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Info className="w-4 h-4 text-green-600" />
                                        <span className="text-gray-600">Scorecard</span>
                                    </div>
                                    <Badge variant="outline">
                                        {institution.last_scorecard_sync 
                                            ? new Date(institution.last_scorecard_sync).toLocaleDateString()
                                            : 'Not synced'
                                        }
                                    </Badge>
                                </div>
                                
                                <p className="text-xs text-gray-500 mt-4">
                                    Data from IPEDS (NCES) and U.S. Dept. of Education College Scorecard
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="costs">
                    <div className="grid md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Tuition & Fees (IPEDS)</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {ipedsMetrics.map(metric => (
                                    <div key={metric.year} className="border-b pb-3 last:border-b-0">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-medium">{metric.year}-{metric.year + 1}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-gray-600">In-State</p>
                                                <p className="font-medium">{formatCurrency(metric.tuition_in_state)}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-600">Out-of-State</p>
                                                <p className="font-medium">{formatCurrency(metric.tuition_out_state)}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Financial Aid</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {latestIPEDS && (
                                    <>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Average Net Price:</span>
                                            <span className="font-medium">{formatCurrency(latestIPEDS.avg_net_price)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Pell Grant Recipients:</span>
                                            <span className="font-medium">{formatPercentage(latestIPEDS.pell_pct)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Any Financial Aid:</span>
                                            <span className="font-medium">{formatPercentage(latestIPEDS.aid_pct_any)}</span>
                                        </div>
                                    </>
                                )}
                                
                                {scorecardMetrics && (
                                    <>
                                        <hr className="my-3" />
                                        <p className="text-sm font-medium text-gray-700">College Scorecard Data:</p>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Median Debt:</span>
                                            <span className="font-medium">{formatCurrency(scorecardMetrics.median_debt)}</span>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="academics">
                    <Card>
                        <CardHeader>
                            <CardTitle>Academic Performance</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid md:grid-cols-3 gap-6">
                                {latestIPEDS && (
                                    <>
                                        <div className="text-center">
                                            <p className="text-2xl font-bold text-blue-600">
                                                {formatPercentage(latestIPEDS.ft_retention_rate)}
                                            </p>
                                            <p className="text-sm text-gray-600">Full-time Retention Rate</p>
                                        </div>
                                        
                                        <div className="text-center">
                                            <p className="text-2xl font-bold text-green-600">
                                                {formatPercentage(latestIPEDS.grad_rate_150)}
                                            </p>
                                            <p className="text-sm text-gray-600">Graduation Rate (150% time)</p>
                                        </div>
                                        
                                        <div className="text-center">
                                            <p className="text-2xl font-bold text-purple-600">
                                                {latestIPEDS.enrollment_ug?.toLocaleString() || 'N/A'}
                                            </p>
                                            <p className="text-sm text-gray-600">Undergraduate Enrollment</p>
                                        </div>
                                    </>
                                )}
                            </div>

                            {scorecardMetrics && (
                                <div className="mt-8">
                                    <h4 className="font-semibold mb-4">Admissions (College Scorecard)</h4>
                                    <div className="grid md:grid-cols-3 gap-6">
                                        <div className="text-center">
                                            <p className="text-2xl font-bold text-orange-600">
                                                {formatPercentage(scorecardMetrics.adm_rate)}
                                            </p>
                                            <p className="text-sm text-gray-600">Admission Rate</p>
                                        </div>
                                        
                                        {scorecardMetrics.sat_avg && (
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-red-600">
                                                    {scorecardMetrics.sat_avg}
                                                </p>
                                                <p className="text-sm text-gray-600">Average SAT</p>
                                            </div>
                                        )}
                                        
                                        {scorecardMetrics.act_mid && (
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-indigo-600">
                                                    {scorecardMetrics.act_mid}
                                                </p>
                                                <p className="text-sm text-gray-600">ACT Midpoint</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="outcomes">
                    <Card>
                        <CardHeader>
                            <CardTitle>Graduate Outcomes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {scorecardMetrics ? (
                                <div className="grid md:grid-cols-2 gap-8">
                                    <div>
                                        <h4 className="font-semibold mb-4">Completion Rates</h4>
                                        <div className="space-y-3">
                                            {scorecardMetrics.completion_rate_4yr && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">4-Year Completion:</span>
                                                    <span className="font-medium">{formatPercentage(scorecardMetrics.completion_rate_4yr)}</span>
                                                </div>
                                            )}
                                            {scorecardMetrics.completion_rate_2yr && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">2-Year Completion:</span>
                                                    <span className="font-medium">{formatPercentage(scorecardMetrics.completion_rate_2yr)}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="font-semibold mb-4">Earnings</h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Median Earnings (10 years):</span>
                                                <span className="font-medium">{formatCurrency(scorecardMetrics.earnings_median_10yr)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-8">
                                    No College Scorecard outcomes data available
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
