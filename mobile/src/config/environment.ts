import Constants from 'expo-constants';

const ENV = {
  dev: {
    // For testing on simulator/emulator:
    apiUrl: 'http://localhost:3000/api/v1',
    
    // For testing on real phone (replace with YOUR computer's IP):
    // apiUrl: 'http://192.168.1.XXX:3000/api/v1',
  },
  prod: {
    apiUrl: 'https://your-deployed-backend.com/api/v1',
  },
};

const getEnvVars = () => {
  const env = Constants.expoConfig?.extra?.env || 'dev';
  return ENV[env as keyof typeof ENV] || ENV.dev;
};

export default getEnvVars();