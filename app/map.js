import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";

const { width, height } = Dimensions.get("window");

// Remplacez par votre vraie clé API Google
const GOOGLE_PLACES_API_KEY = "VOTRE_CLE_API_ICI";

export default function MapScreen() {
  const [location, setLocation] = useState(null);
  const [destination, setDestination] = useState(null);
  const [destinationCoords, setDestinationCoords] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const mapRef = useRef(null);
  const placesRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setErrorMsg("Permission de localisation refusée");
          setLoading(false);
          return;
        }

        let location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setLocation(location.coords);
      } catch (error) {
        setErrorMsg("Erreur lors de la récupération de la position");
        console.error(error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Fonction pour sélectionner une destination
  const handlePlaceSelect = (data, details = null) => {
    if (details) {
      const dest = {
        name: details.name,
        address: details.formatted_address,
        latitude: details.geometry.location.lat,
        longitude: details.geometry.location.lng,
      };
      setDestination(dest);
      setDestinationCoords({
        latitude: details.geometry.location.lat,
        longitude: details.geometry.location.lng,
      });

      // Centrer la carte sur la destination
      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude: details.geometry.location.lat,
            longitude: details.geometry.location.lng,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          },
          1000,
        );
      }

      // Calculer l'itinéraire
      calculateRoute(details.geometry.location);
    }
  };

  // Calculer l'itinéraire (simulation - idéalement utiliser Directions API)
  const calculateRoute = (destCoords) => {
    if (!location) return;

    setRouteCoordinates([
      { latitude: location.latitude, longitude: location.longitude },
      { latitude: destCoords.lat, longitude: destCoords.lng },
    ]);

    // Calcul approximatif de la distance (formule de Haversine)
    const R = 6371; // Rayon de la Terre en km
    const dLat = ((destCoords.lat - location.latitude) * Math.PI) / 180;
    const dLon = ((destCoords.lng - location.longitude) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((location.latitude * Math.PI) / 180) *
        Math.cos((destCoords.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const dist = R * c;

    setDistance(dist.toFixed(1));
    setDuration(Math.round(dist * 15)); // 15 min par km en moyenne
    setShowDetails(true);
  };

  // Réinitialiser la destination
  const clearDestination = () => {
    setDestination(null);
    setDestinationCoords(null);
    setRouteCoordinates([]);
    setDistance(null);
    setDuration(null);
    setShowDetails(false);
    if (placesRef.current) {
      placesRef.current.clear();
    }
  };

  // Centrer sur la position actuelle
  const centerOnUser = () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        1000,
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#8B4513" />
        <Text style={styles.loadingText}>
          Récupération de votre position...
        </Text>
      </View>
    );
  }

  if (errorMsg) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={50} color="#FF6B6B" />
        <Text style={styles.errorText}>{errorMsg}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setLoading(true);
            setErrorMsg(null);
            (async () => {
              let { status } =
                await Location.requestForegroundPermissionsAsync();
              if (status === "granted") {
                let location = await Location.getCurrentPositionAsync({});
                setLocation(location.coords);
                setLoading(false);
              } else {
                setErrorMsg("Permission de localisation refusée");
                setLoading(false);
              }
            })();
          }}
        >
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* En-tête */}
      <SafeAreaView style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#8B4513" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rechercher une destination</Text>
        <TouchableOpacity style={styles.centerButton} onPress={centerOnUser}>
          <Ionicons name="locate" size={24} color="#8B4513" />
        </TouchableOpacity>
      </SafeAreaView>

      {/* Barre de recherche Google Places */}
      <View style={styles.searchContainer}>
        <GooglePlacesAutocomplete
          ref={placesRef}
          placeholder="Où allez-vous ?"
          onPress={handlePlaceSelect}
          query={{
            key: GOOGLE_PLACES_API_KEY,
            language: "fr",
            components: "country:ci", // Limiter à la Côte d'Ivoire
            types: "establishment|geocode|address",
          }}
          fetchDetails={true}
          enablePoweredByContainer={false}
          styles={{
            container: styles.autocompleteContainer,
            textInputContainer: styles.textInputContainer,
            textInput: styles.textInput,
            listView: styles.listView,
            row: styles.row,
            separator: styles.separator,
            description: styles.description,
            loader: styles.loader,
          }}
          debounce={200}
          nearbyPlacesAPI="GooglePlacesSearch"
          GooglePlacesSearchQuery={{
            rankby: "distance",
            types: "establishment",
          }}
          filterReverseGeocodingByTypes={[
            "locality",
            "administrative_area_level_3",
          ]}
          GoogleReverseGeocodingQuery={{
            language: "fr",
          }}
        />
      </View>

      {/* Carte */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={
          location
            ? {
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              }
            : {
                latitude: 5.336, // Abidjan
                longitude: -4.016,
                latitudeDelta: 0.1,
                longitudeDelta: 0.1,
              }
        }
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={true}
        showsScale={true}
      >
        {/* Marqueur de destination */}
        {destinationCoords && (
          <Marker
            coordinate={{
              latitude: destinationCoords.latitude,
              longitude: destinationCoords.longitude,
            }}
            title={destination?.name}
            description={destination?.address}
          >
            <View style={styles.destinationMarker}>
              <Ionicons name="flag" size={24} color="#FF4444" />
            </View>
          </Marker>
        )}

        {/* Itinéraire */}
        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#1E90FF"
            strokeWidth={4}
            lineDashPattern={[0]}
          />
        )}
      </MapView>

      {/* Panneau d'information de destination */}
      {showDetails && destination && (
        <View style={styles.destinationPanel}>
          <View style={styles.destinationInfo}>
            <Ionicons name="location" size={24} color="#8B4513" />
            <View style={styles.destinationTextContainer}>
              <Text style={styles.destinationName} numberOfLines={1}>
                {destination.name}
              </Text>
              <Text style={styles.destinationAddress} numberOfLines={2}>
                {destination.address}
              </Text>
            </View>
            <TouchableOpacity onPress={clearDestination}>
              <Ionicons name="close-circle" size={24} color="#999" />
            </TouchableOpacity>
          </View>

          {distance && duration && (
            <View style={styles.rideInfo}>
              <View style={styles.infoRow}>
                <Ionicons name="car-outline" size={20} color="#666" />
                <Text style={styles.infoText}>{distance} km</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={20} color="#666" />
                <Text style={styles.infoText}>{duration} min</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="cash-outline" size={20} color="#666" />
                <Text style={styles.infoText}>
                  {(distance * 1.2).toFixed(1)} €
                </Text>
              </View>
            </View>
          )}

          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() =>
              Alert.alert(
                "Réservation",
                `Trajet vers ${destination.name} réservé !`,
                [{ text: "OK", onPress: clearDestination }],
              )
            }
          >
            <Text style={styles.confirmButtonText}>
              Confirmer la réservation
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  centerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  searchContainer: {
    position: "absolute",
    top: 80,
    left: 15,
    right: 15,
    zIndex: 20,
    backgroundColor: "transparent",
  },
  autocompleteContainer: {
    flex: 1,
    backgroundColor: "transparent",
  },
  textInputContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    paddingHorizontal: 15,
    height: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  textInput: {
    fontSize: 16,
    color: "#333",
    height: 50,
  },
  listView: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    maxHeight: 200,
  },
  row: {
    padding: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  separator: {
    height: 0,
  },
  description: {
    fontSize: 15,
    color: "#333",
  },
  loader: {
    flexDirection: "row",
    justifyContent: "center",
    padding: 10,
  },
  map: {
    flex: 1,
  },
  destinationMarker: {
    backgroundColor: "#8B4513",
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#FFD700",
  },
  destinationPanel: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 30,
  },
  destinationInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  destinationTextContainer: {
    flex: 1,
    marginLeft: 15,
    marginRight: 10,
  },
  destinationName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  destinationAddress: {
    fontSize: 14,
    color: "#999",
    marginTop: 2,
  },
  rideInfo: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#F0F0F0",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoText: {
    marginLeft: 5,
    fontSize: 14,
    color: "#666",
  },
  confirmButton: {
    backgroundColor: "#8B4513",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  errorText: {
    marginTop: 15,
    fontSize: 16,
    color: "#FF6B6B",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#8B4513",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
