import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, Alert } from 'react-native';
import * as Location from 'expo-location';

// Office Coordinates (e.g., Empire State Building)
const OFFICE_LAT = 40.748817;
const OFFICE_LON = -73.985428;
const GEOFENCE_RADIUS_METERS = 100;

export default function Geofence() {
  const [location, setLocation] = useState(null);
  const [inOffice, setInOffice] = useState(false);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission to access location was denied');
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
      checkGeofence(loc.coords.latitude, loc.coords.longitude);
    })();
  }, []);

  const checkGeofence = (lat, lon) => {
    // Basic Haversine distance for mock MVP
    const R = 6371e3; // metres
    const φ1 = lat * Math.PI/180;
    const φ2 = OFFICE_LAT * Math.PI/180;
    const Δφ = (OFFICE_LAT-lat) * Math.PI/180;
    const Δλ = (OFFICE_LON-lon) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    const distance = R * c;
    setInOffice(distance <= GEOFENCE_RADIUS_METERS);
  };

  const handleCheckIn = () => {
    if (inOffice) {
      Alert.alert("Success", "You are within the office radius. Opening Camera...");
      // In a real app, navigate to the Expo Camera screen here
    } else {
      Alert.alert("Access Denied", "You must be physically present at the office to check in.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mobile SmartVerify</Text>
      <Text>Location Status: {inOffice ? "✅ At Office" : "❌ Away"}</Text>
      
      <View style={{ marginTop: 20 }}>
        <Button 
          title="Mark Attendance" 
          onPress={handleCheckIn} 
          color={inOffice ? "#10b981" : "#ef4444"} 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20
  }
});
