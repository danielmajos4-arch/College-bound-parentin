import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Timeline from "./Timeline";

import Templates from "./Templates";

import Community from "./Community";

import Resources from "./Resources";

import FamilyIntake from "./FamilyIntake";

import PlanViewer from "./PlanViewer";

import Pillars from "./Pillars";

import Pillar1 from "./Pillar1";

import UpcomingEvents from "./UpcomingEvents";

import Referrals from "./Referrals";

import ScholarshipMatchQuiz from "./ScholarshipMatchQuiz";

import ScholarshipMatches from "./ScholarshipMatches";

import StrategicInsights from "./StrategicInsights";

import ManageScholarships from "./ManageScholarships";

import FinancialAcademy from "./FinancialAcademy";

import FamilyOnboarding from "./FamilyOnboarding";

import ManageResources from "./ManageResources";

import Event from "./Event";

import ManageEvents from "./ManageEvents";

import BulkImport from "./BulkImport";

import FamilyProfile from "./FamilyProfile";

import AskAnything from "./AskAnything";

import ActionPlans from "./ActionPlans";

import MyToolbox from "./MyToolbox";

import ManageCollegeCosts from "./ManageCollegeCosts";

import HBCUHub from "./HBCUHub";

import MiddleSchoolFoundation from "./MiddleSchoolFoundation";

import AidComparator from "./AidComparator";

import FirstYearNavigator from "./FirstYearNavigator";

import AcademicSuccess from "./AcademicSuccess";

import CampusEngagementMap from "./CampusEngagementMap";

import CareerPipeline from "./CareerPipeline";

import FinancialHealthMonitor from "./FinancialHealthMonitor";

import ParentDashboard from "./ParentDashboard";

import Launchpad from "./Launchpad";

import ScholarshipSearch from "./ScholarshipSearch";

import FinancialStrategy from "./FinancialStrategy";

import AdminDashboard from "./AdminDashboard";

import ManageVideos from "./ManageVideos";

import InviteFamily from "./InviteFamily";

import DataImports from "./DataImports";

import CollegeDetail from "./CollegeDetail";

import Pillar3Checklist from "./Pillar3Checklist";

import Pillar2Informed from "./Pillar2Informed";

import InsightDetail from "./InsightDetail";

import Pillar4Enrichment from "./Pillar4Enrichment";

import Pillar5Internships from "./Pillar5Internships";

import Pillar6Mentorship from "./Pillar6Mentorship";

import FAFSAAssistance from "./FAFSAAssistance";

import Pillar7Scholarships from "./Pillar7Scholarships";

import ScholarshipAIFinder from "./ScholarshipAIFinder";

import Pillar8Coaching from "./Pillar8Coaching";

import FindCoach from "./FindCoach";

import Journey from "./Journey";

import JourneyMiddleSchoolPassions from "./JourneyMiddleSchoolPassions";

import JourneyMiddleSchoolPSAT from "./JourneyMiddleSchoolPSAT";

import JourneyHighSchoolCourses from "./JourneyHighSchoolCourses";

import JourneyHighSchoolExtracurriculars from "./JourneyHighSchoolExtracurriculars";

import JourneyHighSchoolSummer from "./JourneyHighSchoolSummer";

import JourneyHighSchoolTestPrep from "./JourneyHighSchoolTestPrep";

import JourneyHighSchoolCollegeList from "./JourneyHighSchoolCollegeList";

import JourneyHighSchoolEssay from "./JourneyHighSchoolEssay";

import JourneyHighSchoolRecommendations from "./JourneyHighSchoolRecommendations";

import JourneyAdmissionsApply from "./JourneyAdmissionsApply";

import JourneyAdmissionsDecision from "./JourneyAdmissionsDecision";

import JourneyAdmissionsAidComparison from "./JourneyAdmissionsAidComparison";

import JourneyTransitionToCollege from "./JourneyTransitionToCollege";

import ManageStrategicInsights from "./ManageStrategicInsights";

import RoadmapAgent from "./RoadmapAgent";

import Welcome from "./Welcome";

import TourCBPAI from "./TourCBPAI";

import UpgradeToPremium from "./UpgradeToPremium";

import ManagePillarVideos from "./ManagePillarVideos";

import MeetCBPTeam from "./MeetCBPTeam";

import ManageTestimonials from "./ManageTestimonials";

import ScholarshipCoaching from "./ScholarshipCoaching";

import GetOrganized from "./GetOrganized";

import JourneyMiddleSchoolValues from "./JourneyMiddleSchoolValues";

import JourneyMiddleSchoolAcademics from "./JourneyMiddleSchoolAcademics";

import JourneyCollegeSuccessCampusResources from "./JourneyCollegeSuccessCampusResources";

import JourneyCollegeSuccessInternships from "./JourneyCollegeSuccessInternships";

import JourneyCollegeSuccessMentors from "./JourneyCollegeSuccessMentors";

import JourneyCollegeSuccessScholarships from "./JourneyCollegeSuccessScholarships";

import PlatformAIAssistant from "./PlatformAIAssistant";

import CommunityPage from "./CommunityPage";

import CBPCollegeExpertsPage from "./CBPCollegeExpertsPage";

import CBPMomsPage from "./CBPMomsPage";

import CommunityPartnersPage from "./CommunityPartnersPage";

import TheVillageDirectory from "./TheVillageDirectory";

import StudentIntakeForm from "./StudentIntakeForm";

import TestScenarios from "./TestScenarios";

import Home from "./Home";

import ManageVillageMembers from "./ManageVillageMembers";

import ManualUserManagement from "./ManualUserManagement";

import PaymentCancel from "./PaymentCancel";

import ManageCommunityPartners from "./ManageCommunityPartners";

import RoadmapQA from "./RoadmapQA";

import AdminSeed from "./AdminSeed";

import ManageActivities from "./ManageActivities";

import StartWithEnd from "./StartWithEnd";

import UserAndFamilyManagement from "./UserAndFamilyManagement";

import RoleManager from "./RoleManager";

import GoPremium from "./GoPremium";

import PaymentSuccess from "./payment-success";

import ManagePremiumUsers from "./ManagePremiumUsers";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Timeline: Timeline,
    
    Templates: Templates,
    
    Community: Community,
    
    Resources: Resources,
    
    FamilyIntake: FamilyIntake,
    
    PlanViewer: PlanViewer,
    
    Pillars: Pillars,
    
    Pillar1: Pillar1,
    
    UpcomingEvents: UpcomingEvents,
    
    Referrals: Referrals,
    
    ScholarshipMatchQuiz: ScholarshipMatchQuiz,
    
    ScholarshipMatches: ScholarshipMatches,
    
    StrategicInsights: StrategicInsights,
    
    ManageScholarships: ManageScholarships,
    
    FinancialAcademy: FinancialAcademy,
    
    FamilyOnboarding: FamilyOnboarding,
    
    ManageResources: ManageResources,
    
    Event: Event,
    
    ManageEvents: ManageEvents,
    
    BulkImport: BulkImport,
    
    FamilyProfile: FamilyProfile,
    
    AskAnything: AskAnything,
    
    ActionPlans: ActionPlans,
    
    MyToolbox: MyToolbox,
    
    ManageCollegeCosts: ManageCollegeCosts,
    
    HBCUHub: HBCUHub,
    
    MiddleSchoolFoundation: MiddleSchoolFoundation,
    
    AidComparator: AidComparator,
    
    FirstYearNavigator: FirstYearNavigator,
    
    AcademicSuccess: AcademicSuccess,
    
    CampusEngagementMap: CampusEngagementMap,
    
    CareerPipeline: CareerPipeline,
    
    FinancialHealthMonitor: FinancialHealthMonitor,
    
    ParentDashboard: ParentDashboard,
    
    Launchpad: Launchpad,
    
    ScholarshipSearch: ScholarshipSearch,
    
    FinancialStrategy: FinancialStrategy,
    
    AdminDashboard: AdminDashboard,
    
    ManageVideos: ManageVideos,
    
    InviteFamily: InviteFamily,
    
    DataImports: DataImports,
    
    CollegeDetail: CollegeDetail,
    
    Pillar3Checklist: Pillar3Checklist,
    
    Pillar2Informed: Pillar2Informed,
    
    InsightDetail: InsightDetail,
    
    Pillar4Enrichment: Pillar4Enrichment,
    
    Pillar5Internships: Pillar5Internships,
    
    Pillar6Mentorship: Pillar6Mentorship,
    
    FAFSAAssistance: FAFSAAssistance,
    
    Pillar7Scholarships: Pillar7Scholarships,
    
    ScholarshipAIFinder: ScholarshipAIFinder,
    
    Pillar8Coaching: Pillar8Coaching,
    
    FindCoach: FindCoach,
    
    Journey: Journey,
    
    JourneyMiddleSchoolPassions: JourneyMiddleSchoolPassions,
    
    JourneyMiddleSchoolPSAT: JourneyMiddleSchoolPSAT,
    
    JourneyHighSchoolCourses: JourneyHighSchoolCourses,
    
    JourneyHighSchoolExtracurriculars: JourneyHighSchoolExtracurriculars,
    
    JourneyHighSchoolSummer: JourneyHighSchoolSummer,
    
    JourneyHighSchoolTestPrep: JourneyHighSchoolTestPrep,
    
    JourneyHighSchoolCollegeList: JourneyHighSchoolCollegeList,
    
    JourneyHighSchoolEssay: JourneyHighSchoolEssay,
    
    JourneyHighSchoolRecommendations: JourneyHighSchoolRecommendations,
    
    JourneyAdmissionsApply: JourneyAdmissionsApply,
    
    JourneyAdmissionsDecision: JourneyAdmissionsDecision,
    
    JourneyAdmissionsAidComparison: JourneyAdmissionsAidComparison,
    
    JourneyTransitionToCollege: JourneyTransitionToCollege,
    
    ManageStrategicInsights: ManageStrategicInsights,
    
    RoadmapAgent: RoadmapAgent,
    
    Welcome: Welcome,
    
    TourCBPAI: TourCBPAI,
    
    UpgradeToPremium: UpgradeToPremium,
    
    ManagePillarVideos: ManagePillarVideos,
    
    MeetCBPTeam: MeetCBPTeam,
    
    ManageTestimonials: ManageTestimonials,
    
    ScholarshipCoaching: ScholarshipCoaching,
    
    GetOrganized: GetOrganized,
    
    JourneyMiddleSchoolValues: JourneyMiddleSchoolValues,
    
    JourneyMiddleSchoolAcademics: JourneyMiddleSchoolAcademics,
    
    JourneyCollegeSuccessCampusResources: JourneyCollegeSuccessCampusResources,
    
    JourneyCollegeSuccessInternships: JourneyCollegeSuccessInternships,
    
    JourneyCollegeSuccessMentors: JourneyCollegeSuccessMentors,
    
    JourneyCollegeSuccessScholarships: JourneyCollegeSuccessScholarships,
    
    PlatformAIAssistant: PlatformAIAssistant,
    
    CommunityPage: CommunityPage,
    
    CBPCollegeExpertsPage: CBPCollegeExpertsPage,
    
    CBPMomsPage: CBPMomsPage,
    
    CommunityPartnersPage: CommunityPartnersPage,
    
    TheVillageDirectory: TheVillageDirectory,
    
    StudentIntakeForm: StudentIntakeForm,
    
    TestScenarios: TestScenarios,
    
    Home: Home,
    
    ManageVillageMembers: ManageVillageMembers,
    
    ManualUserManagement: ManualUserManagement,
    
    PaymentCancel: PaymentCancel,
    
    ManageCommunityPartners: ManageCommunityPartners,
    
    RoadmapQA: RoadmapQA,
    
    AdminSeed: AdminSeed,
    
    ManageActivities: ManageActivities,
    
    StartWithEnd: StartWithEnd,
    
    UserAndFamilyManagement: UserAndFamilyManagement,
    
    RoleManager: RoleManager,
    
    GoPremium: GoPremium,
    
    PaymentSuccess: PaymentSuccess,
    
    ManagePremiumUsers: ManagePremiumUsers,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Timeline" element={<Timeline />} />
                
                <Route path="/Templates" element={<Templates />} />
                
                <Route path="/Community" element={<Community />} />
                
                <Route path="/Resources" element={<Resources />} />
                
                <Route path="/FamilyIntake" element={<FamilyIntake />} />
                
                <Route path="/PlanViewer" element={<PlanViewer />} />
                
                <Route path="/Pillars" element={<Pillars />} />
                
                <Route path="/Pillar1" element={<Pillar1 />} />
                
                <Route path="/UpcomingEvents" element={<UpcomingEvents />} />
                
                <Route path="/Referrals" element={<Referrals />} />
                
                <Route path="/ScholarshipMatchQuiz" element={<ScholarshipMatchQuiz />} />
                
                <Route path="/ScholarshipMatches" element={<ScholarshipMatches />} />
                
                <Route path="/StrategicInsights" element={<StrategicInsights />} />
                
                <Route path="/ManageScholarships" element={<ManageScholarships />} />
                
                <Route path="/FinancialAcademy" element={<FinancialAcademy />} />
                
                <Route path="/FamilyOnboarding" element={<FamilyOnboarding />} />
                
                <Route path="/ManageResources" element={<ManageResources />} />
                
                <Route path="/Event" element={<Event />} />
                
                <Route path="/ManageEvents" element={<ManageEvents />} />
                
                <Route path="/BulkImport" element={<BulkImport />} />
                
                <Route path="/FamilyProfile" element={<FamilyProfile />} />
                
                <Route path="/AskAnything" element={<AskAnything />} />
                
                <Route path="/ActionPlans" element={<ActionPlans />} />
                
                <Route path="/MyToolbox" element={<MyToolbox />} />
                
                <Route path="/ManageCollegeCosts" element={<ManageCollegeCosts />} />
                
                <Route path="/HBCUHub" element={<HBCUHub />} />
                
                <Route path="/MiddleSchoolFoundation" element={<MiddleSchoolFoundation />} />
                
                <Route path="/AidComparator" element={<AidComparator />} />
                
                <Route path="/FirstYearNavigator" element={<FirstYearNavigator />} />
                
                <Route path="/AcademicSuccess" element={<AcademicSuccess />} />
                
                <Route path="/CampusEngagementMap" element={<CampusEngagementMap />} />
                
                <Route path="/CareerPipeline" element={<CareerPipeline />} />
                
                <Route path="/FinancialHealthMonitor" element={<FinancialHealthMonitor />} />
                
                <Route path="/ParentDashboard" element={<ParentDashboard />} />
                
                <Route path="/Launchpad" element={<Launchpad />} />
                
                <Route path="/ScholarshipSearch" element={<ScholarshipSearch />} />
                
                <Route path="/FinancialStrategy" element={<FinancialStrategy />} />
                
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                
                <Route path="/ManageVideos" element={<ManageVideos />} />
                
                <Route path="/InviteFamily" element={<InviteFamily />} />
                
                <Route path="/DataImports" element={<DataImports />} />
                
                <Route path="/CollegeDetail" element={<CollegeDetail />} />
                
                <Route path="/Pillar3Checklist" element={<Pillar3Checklist />} />
                
                <Route path="/Pillar2Informed" element={<Pillar2Informed />} />
                
                <Route path="/InsightDetail" element={<InsightDetail />} />
                
                <Route path="/Pillar4Enrichment" element={<Pillar4Enrichment />} />
                
                <Route path="/Pillar5Internships" element={<Pillar5Internships />} />
                
                <Route path="/Pillar6Mentorship" element={<Pillar6Mentorship />} />
                
                <Route path="/FAFSAAssistance" element={<FAFSAAssistance />} />
                
                <Route path="/Pillar7Scholarships" element={<Pillar7Scholarships />} />
                
                <Route path="/ScholarshipAIFinder" element={<ScholarshipAIFinder />} />
                
                <Route path="/Pillar8Coaching" element={<Pillar8Coaching />} />
                
                <Route path="/FindCoach" element={<FindCoach />} />
                
                <Route path="/Journey" element={<Journey />} />
                
                <Route path="/JourneyMiddleSchoolPassions" element={<JourneyMiddleSchoolPassions />} />
                
                <Route path="/JourneyMiddleSchoolPSAT" element={<JourneyMiddleSchoolPSAT />} />
                
                <Route path="/JourneyHighSchoolCourses" element={<JourneyHighSchoolCourses />} />
                
                <Route path="/JourneyHighSchoolExtracurriculars" element={<JourneyHighSchoolExtracurriculars />} />
                
                <Route path="/JourneyHighSchoolSummer" element={<JourneyHighSchoolSummer />} />
                
                <Route path="/JourneyHighSchoolTestPrep" element={<JourneyHighSchoolTestPrep />} />
                
                <Route path="/JourneyHighSchoolCollegeList" element={<JourneyHighSchoolCollegeList />} />
                
                <Route path="/JourneyHighSchoolEssay" element={<JourneyHighSchoolEssay />} />
                
                <Route path="/JourneyHighSchoolRecommendations" element={<JourneyHighSchoolRecommendations />} />
                
                <Route path="/JourneyAdmissionsApply" element={<JourneyAdmissionsApply />} />
                
                <Route path="/JourneyAdmissionsDecision" element={<JourneyAdmissionsDecision />} />
                
                <Route path="/JourneyAdmissionsAidComparison" element={<JourneyAdmissionsAidComparison />} />
                
                <Route path="/JourneyTransitionToCollege" element={<JourneyTransitionToCollege />} />
                
                <Route path="/ManageStrategicInsights" element={<ManageStrategicInsights />} />
                
                <Route path="/RoadmapAgent" element={<RoadmapAgent />} />
                
                <Route path="/Welcome" element={<Welcome />} />
                
                <Route path="/TourCBPAI" element={<TourCBPAI />} />
                
                <Route path="/UpgradeToPremium" element={<UpgradeToPremium />} />
                
                <Route path="/ManagePillarVideos" element={<ManagePillarVideos />} />
                
                <Route path="/MeetCBPTeam" element={<MeetCBPTeam />} />
                
                <Route path="/ManageTestimonials" element={<ManageTestimonials />} />
                
                <Route path="/ScholarshipCoaching" element={<ScholarshipCoaching />} />
                
                <Route path="/GetOrganized" element={<GetOrganized />} />
                
                <Route path="/JourneyMiddleSchoolValues" element={<JourneyMiddleSchoolValues />} />
                
                <Route path="/JourneyMiddleSchoolAcademics" element={<JourneyMiddleSchoolAcademics />} />
                
                <Route path="/JourneyCollegeSuccessCampusResources" element={<JourneyCollegeSuccessCampusResources />} />
                
                <Route path="/JourneyCollegeSuccessInternships" element={<JourneyCollegeSuccessInternships />} />
                
                <Route path="/JourneyCollegeSuccessMentors" element={<JourneyCollegeSuccessMentors />} />
                
                <Route path="/JourneyCollegeSuccessScholarships" element={<JourneyCollegeSuccessScholarships />} />
                
                <Route path="/PlatformAIAssistant" element={<PlatformAIAssistant />} />
                
                <Route path="/CommunityPage" element={<CommunityPage />} />
                
                <Route path="/CBPCollegeExpertsPage" element={<CBPCollegeExpertsPage />} />
                
                <Route path="/CBPMomsPage" element={<CBPMomsPage />} />
                
                <Route path="/CommunityPartnersPage" element={<CommunityPartnersPage />} />
                
                <Route path="/TheVillageDirectory" element={<TheVillageDirectory />} />
                
                <Route path="/StudentIntakeForm" element={<StudentIntakeForm />} />
                
                <Route path="/TestScenarios" element={<TestScenarios />} />
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/ManageVillageMembers" element={<ManageVillageMembers />} />
                
                <Route path="/ManualUserManagement" element={<ManualUserManagement />} />
                
                <Route path="/PaymentCancel" element={<PaymentCancel />} />
                
                <Route path="/ManageCommunityPartners" element={<ManageCommunityPartners />} />
                
                <Route path="/RoadmapQA" element={<RoadmapQA />} />
                
                <Route path="/AdminSeed" element={<AdminSeed />} />
                
                <Route path="/ManageActivities" element={<ManageActivities />} />
                
                <Route path="/StartWithEnd" element={<StartWithEnd />} />
                
                <Route path="/UserAndFamilyManagement" element={<UserAndFamilyManagement />} />
                
                <Route path="/RoleManager" element={<RoleManager />} />
                
                <Route path="/GoPremium" element={<GoPremium />} />
                
                <Route path="/payment-success" element={<PaymentSuccess />} />
                
                <Route path="/ManagePremiumUsers" element={<ManagePremiumUsers />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}