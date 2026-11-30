import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import './src/utils/ensureWebFonts';

const linking = {
  prefixes: [
    'https://interiorsdesignworld.neighshopglobal.com',
    'http://interiorsdesignworld.neighshopglobal.com',
    'http://localhost:8081',
    'http://127.0.0.1:8081',
    '/',
  ],
  config: {
    screens: {
      Home: '',
      AIDesignStudio: 'ai-design-studio',
      AIDesignStudioStart: 'ai-design-studio/start',
      AIDesignStudioStyle: 'ai-design-studio/style',
      AIDesignStudioPreferences: 'ai-design-studio/preferences',
      AIDesignStudioReview: 'ai-design-studio/review',
      AIDesignStudioProgress: 'ai-design-studio/progress',
      AIDesignStudioResults: 'ai-design-studio/results',
      DesignDetail: {
        path: 'ai-design-studio/design/:id',
        parse: {
          id: (id) => id,
          jobId: (jobId) => jobId,
        },
        stringify: {
          id: (id) => String(id),
          jobId: (jobId) => (jobId == null ? '' : String(jobId)),
        },
      },
      MyDesigns: 'my/designs',
      Calculator: 'calculator',
      CalculatorTool: 'calculator/:id/:tool',
      CalculatorRates: 'calculator/rates',
      QuickEstimate: 'estimate',
      AdminLogin: 'admin/login',
      AdminDashboard: 'admin',
      AdminDesignJobs: 'admin/design-jobs',
      AdminAiUsage: 'admin/ai-usage',
      AdminRateCards: 'admin/rate-cards',
      AdminSettings: 'admin/settings',
      Professionals: 'professionals',
      ProfessionalApply: 'professionals/apply',
      ProfessionalLogin: 'professionals/login',
      ProfessionalDashboard: 'professionals/dashboard',
      ProfessionalProfile: 'professionals/:id',
      AuthLogin: 'login',
      AuthOtp: 'login/otp',
      AuthProfileSetup: 'register/profile',
      CreditsPackages: 'credits',
      Profile: 'profile',
      MyEnquiries: 'my/connections',
    },
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <NavigationContainer linking={linking} documentTitle={{ formatter: () => 'Home Interiors World' }}>
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
