import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ToolScreen from '../screens/ToolScreen';
import PdfEditorScreen from '../screens/PdfEditorScreen';
import PassportScreen from '../screens/PassportScreen';
import ResumeScreen from '../screens/ResumeScreen';
import BiodataScreen from '../screens/BiodataScreen';
import IdCardScreen from '../screens/IdCardScreen';
import PosterScreen from '../screens/PosterScreen';
import TypingScreen from '../screens/TypingScreen';

const Stack = createNativeStackNavigator();
const noHeader = { headerShown: false, animation: 'slide_from_right' as const };

export default function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="Home" screenOptions={{ gestureEnabled: true }}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Tool" component={ToolScreen} options={noHeader} />
      <Stack.Screen name="PdfEditor" component={PdfEditorScreen} options={noHeader} />
      <Stack.Screen name="Passport" component={PassportScreen} options={noHeader} />
      <Stack.Screen name="Resume" component={ResumeScreen} options={noHeader} />
      <Stack.Screen name="Biodata" component={BiodataScreen} options={noHeader} />
      <Stack.Screen name="IdCard" component={IdCardScreen} options={noHeader} />
      <Stack.Screen name="Poster" component={PosterScreen} options={noHeader} />
      <Stack.Screen name="Typing" component={TypingScreen} options={noHeader} />
    </Stack.Navigator>
  );
}
