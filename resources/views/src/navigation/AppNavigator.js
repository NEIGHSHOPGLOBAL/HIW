import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeView from '../views/HomeView';

import AIDesignStudioFlowView from '../views/AIDesignStudioFlowView';
import AIDesignStudioProgressView from '../views/AIDesignStudioProgressView';
import AIDesignStudioResultsView from '../views/AIDesignStudioResultsView';
import DesignDetailView from '../views/DesignDetailView';
import MyDesignsView from '../views/MyDesignsView';

import CalculatorHomeView from '../views/CalculatorHomeView';
import CalculatorToolView from '../views/CalculatorToolView';
import CalculatorRatesView from '../views/CalculatorRatesView';
import QuickEstimateView from '../views/QuickEstimateView';

import AdminLoginView from '../views/AdminLoginView';
import AdminDashboardView from '../views/AdminDashboardView';
import AdminDesignJobsView from '../views/AdminDesignJobsView';
import AdminAiUsageView from '../views/AdminAiUsageView';
import AdminRateCardsView from '../views/AdminRateCardsView';
import AdminSettingsView from '../views/AdminSettingsView';

import ProfessionalSegmentView from '../views/ProfessionalSegmentView';

import AuthLoginView from '../views/AuthLoginView';
import AuthOtpView from '../views/AuthOtpView';
import AuthProfileSetupView from '../views/AuthProfileSetupView';
import CreditsPackagesView from '../views/CreditsPackagesView';
import ProfileView from '../views/ProfileView';
import MyEnquiriesView from '../views/MyEnquiriesView';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FAF6F1' } }}
    >
      <Stack.Screen name="Home" component={HomeView} />

      {/* AI Design Studio — single-page wizard + progress/results */}
      <Stack.Screen name="AIDesignStudio" component={AIDesignStudioFlowView} />
      <Stack.Screen name="AIDesignStudioStart" component={AIDesignStudioFlowView} />
      <Stack.Screen name="AIDesignStudioStyle" component={AIDesignStudioFlowView} />
      <Stack.Screen name="AIDesignStudioPreferences" component={AIDesignStudioFlowView} />
      <Stack.Screen name="AIDesignStudioReview" component={AIDesignStudioFlowView} />
      <Stack.Screen name="AIDesignStudioProgress" component={AIDesignStudioProgressView} />
      <Stack.Screen name="AIDesignStudioResults" component={AIDesignStudioResultsView} />
      <Stack.Screen name="DesignDetail" component={DesignDetailView} />
      <Stack.Screen name="MyDesigns" component={MyDesignsView} />

      {/* Smart Calculator — owned by the calculator frontend workstream */}
      <Stack.Screen name="Calculator" component={CalculatorHomeView} />
      <Stack.Screen name="CalculatorTool" component={CalculatorToolView} />
      <Stack.Screen name="CalculatorRates" component={CalculatorRatesView} />
      <Stack.Screen name="QuickEstimate" component={QuickEstimateView} />

      {/* Super Admin — owned by the admin panel workstream */}
      <Stack.Screen name="AdminLogin" component={AdminLoginView} />
      <Stack.Screen name="AdminDashboard" component={AdminDashboardView} />
      <Stack.Screen name="AdminDesignJobs" component={AdminDesignJobsView} />
      <Stack.Screen name="AdminAiUsage" component={AdminAiUsageView} />
      <Stack.Screen name="AdminRateCards" component={AdminRateCardsView} />
      <Stack.Screen name="AdminSettings" component={AdminSettingsView} />

      {/* Professional Discovery — single UI segment wired to existing APIs */}
      <Stack.Screen name="Professionals" component={ProfessionalSegmentView} />
      <Stack.Screen name="ProfessionalProfile" component={ProfessionalSegmentView} />
      <Stack.Screen name="ProfessionalApply" component={ProfessionalSegmentView} />
      <Stack.Screen name="ProfessionalLogin" component={ProfessionalSegmentView} />
      <Stack.Screen name="ProfessionalDashboard" component={ProfessionalSegmentView} />

      {/* Auth, Credits & Account — user.md */}
      <Stack.Screen name="AuthLogin" component={AuthLoginView} />
      <Stack.Screen name="AuthOtp" component={AuthOtpView} />
      <Stack.Screen name="AuthProfileSetup" component={AuthProfileSetupView} />
      <Stack.Screen name="CreditsPackages" component={CreditsPackagesView} />
      <Stack.Screen name="Profile" component={ProfileView} />
      <Stack.Screen name="MyEnquiries" component={MyEnquiriesView} />
    </Stack.Navigator>
  );
}
