import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';

export default function RootLayout() {
  return (
    <>
      {/* Root Stack — registers all top-level screens */}
      <Stack>
        {/* Bottom tab group */}
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false }}
        />

        {/* Create Trip — slides up from bottom */}
        <Stack.Screen
          name="create-trip"
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
            presentation: 'modal',
          }}
        />

        {/* Trip Details — slides in from right */}
        <Stack.Screen
          name="trip-details"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />

        {/* Camera — full-screen modal */}
        <Stack.Screen
          name="camera"
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
            presentation: 'fullScreenModal',
          }}
        />

        {/* Location — full-screen modal */}
        <Stack.Screen
          name="location"
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
            presentation: 'fullScreenModal',
          }}
        />

        {/* Contacts — full-screen modal */}
        <Stack.Screen
          name="contacts"
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
            presentation: 'fullScreenModal',
          }}
        />

        {/* Clipboard — full-screen modal */}
        <Stack.Screen
          name="clipboard"
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
            presentation: 'fullScreenModal',
          }}
        />
      </Stack>

      <StatusBar style="auto" />
    </>
  );
}
