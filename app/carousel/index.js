import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Circle, Line } from "react-native-svg";

// Importer l'image
import voitureImage from "../../assets/images/voiture.jpg";

const { width, height } = Dimensions.get("window");

export default function CarouselScreen() {
  const scrollViewRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const slides = [
    // Slide 1: Page d'accueil avec ligne verticale jaune et bouton carte
    {
      id: 1,
      content: (
        <View style={[styles.slide, { backgroundColor: "#8B4513" }]}>
          {/* Motif décoratif jaune - ligne verticale */}
          <Svg height={height} width={width} style={styles.svgContainer}>
            {/* Ligne verticale jaune sur la droite */}
            <Line
              x1={width - 40}
              y1={120}
              x2={width - 40}
              y2={height - 150}
              stroke="#FFD700"
              strokeWidth={3}
              strokeLinecap="round"
            />

            {/* Points décoratifs sur la ligne */}
            <Circle
              cx={width - 40}
              cy={250}
              r={3}
              fill="#FFD700"
              opacity={0.7}
            />
            <Circle
              cx={width - 40}
              cy={400}
              r={3}
              fill="#FFD700"
              opacity={0.7}
            />
            <Circle
              cx={width - 40}
              cy={550}
              r={3}
              fill="#FFD700"
              opacity={0.7}
            />
          </Svg>

          {/* Contenu principal */}
          <View style={styles.header}>
            <Text style={styles.logo}>bravy</Text>
          </View>

          <View style={styles.imageContainer}>
            <Image
              source={voitureImage}
              style={styles.voitureImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.textContainer}>
            <View style={styles.mainTextWrapper}>
              <Text style={styles.mainText}>Bouger devient</Text>
              <View style={styles.underlineBlue} />
            </View>

            <View style={styles.facileWrapper}>
              <Text style={styles.facileText}>facile</Text>
              <View style={styles.underlineBlue} />
            </View>

            <Text style={styles.subText}>
              Un trajet rapide, sûr et accessible en quelques clics.
            </Text>

            {/* Bouton pour accéder à la carte */}
            <TouchableOpacity
              style={styles.mapButton}
              onPress={() => router.push("/map")}
            >
              <Ionicons name="location-outline" size={20} color="#8B4513" />
              <Text style={styles.mapButtonText}>Voir ma position</Text>
            </TouchableOpacity>
          </View>
        </View>
      ),
    },
    // Slide 2: Page d'inscription
    {
      id: 2,
      content: (
        <View style={[styles.slide, { backgroundColor: "#FFFFFF" }]}>
          <View style={styles.slideHeader}>
            <Text style={styles.slideLogo}>bravy</Text>
          </View>
          <Text style={styles.slideTitle}>Inscription</Text>
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Entrez votre nom complet</Text>
              <View style={styles.inputField}>
                <Text style={styles.placeholder}>Nom complet</Text>
              </View>
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Entrez votre numéro</Text>
              <View style={styles.inputField}>
                <Text style={styles.placeholder}>Numéro de téléphone</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.validateButton}>
              <Text style={styles.validateButtonText}>Valider</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.linkText}>
                Vous avez déjà un compte ? Connectez-vous
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ),
    },
    // Slide 3: Page de connexion
    {
      id: 3,
      content: (
        <View style={[styles.slide, { backgroundColor: "#FFFFFF" }]}>
          <View style={styles.slideHeader}>
            <Text style={styles.slideLogo}>bravy</Text>
          </View>
          <Text style={styles.slideTitle}>Connexion</Text>
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Entrez votre numéro</Text>
              <View style={styles.inputField}>
                <Text style={styles.placeholder}>Numéro de téléphone</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.validateButton}>
              <Text style={styles.validateButtonText}>Valider</Text>
            </TouchableOpacity>
            <View style={styles.noteContainer}>
              <Text style={styles.noteText}>
                Nouvelles sur Bravy Tileservice-vos navigateurs.
              </Text>
            </View>
          </View>
        </View>
      ),
    },
  ];

  const handleScroll = (event) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / width);
    setCurrentIndex(index);
  };

  const goToSlide = (index) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: index * width, animated: true });
      setCurrentIndex(index);
    }
  };

  return (
    <View style={styles.container}>
      {/* Carrousel */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        decelerationRate="fast"
        style={styles.scrollView}
      >
        {slides.map((slide) => (
          <View key={slide.id} style={styles.slideWrapper}>
            {slide.content}
          </View>
        ))}
      </ScrollView>

      {/* Indicateurs de page */}
      <View style={styles.pagination}>
        {slides.map((_, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => goToSlide(index)}
            style={[
              styles.dot,
              currentIndex === index ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollView: {
    flex: 1,
  },
  slideWrapper: {
    width: width,
    height: height,
  },
  slide: {
    flex: 1,
    width: width,
    height: height,
    position: "relative",
  },
  svgContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  // Styles pour slide 1 (home)
  header: {
    alignItems: "center",
    paddingTop: 60,
    zIndex: 2,
  },
  logo: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FFFFFF",
    zIndex: 2,
  },
  imageContainer: {
    alignItems: "center",
    marginTop: 40,
    zIndex: 2,
  },
  voitureImage: {
    width: width * 0.9,
    height: 200,
    zIndex: 2,
  },
  textContainer: {
    alignItems: "center",
    marginTop: 30,
    paddingHorizontal: 20,
    zIndex: 2,
  },
  mainTextWrapper: {
    alignItems: "center",
    marginBottom: 15,
    position: "relative",
    width: "100%",
    zIndex: 2,
  },
  facileWrapper: {
    alignItems: "center",
    marginBottom: 20,
    position: "relative",
    width: "100%",
    zIndex: 2,
  },
  mainText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 5,
  },
  facileText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 5,
  },
  underlineBlue: {
    width: "70%",
    height: 3,
    backgroundColor: "#1E90FF",
    marginTop: 0,
    borderRadius: 2,
    alignSelf: "center",
  },
  subText: {
    fontSize: 16,
    color: "#FFFFFF",
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 20,
    opacity: 0.9,
    marginTop: 10,
  },
  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    marginTop: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  mapButtonText: {
    color: "#8B4513",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  // Styles pour slides 2 et 3
  slideHeader: {
    alignItems: "center",
    paddingTop: 60,
  },
  slideLogo: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#8B4513",
  },
  slideTitle: {
    fontSize: 28,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
    marginTop: 30,
    marginBottom: 20,
  },
  form: {
    paddingHorizontal: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
    fontWeight: "500",
  },
  inputField: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    padding: 15,
    backgroundColor: "#F9F9F9",
  },
  placeholder: {
    color: "#999",
    fontSize: 16,
  },
  validateButton: {
    backgroundColor: "#8B4513",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  validateButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  linkText: {
    color: "#8B4513",
    fontSize: 14,
    textDecorationLine: "underline",
    textAlign: "center",
  },
  noteContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  noteText: {
    color: "#666",
    fontSize: 12,
    textAlign: "center",
    fontStyle: "italic",
  },
  pagination: {
    flexDirection: "row",
    position: "absolute",
    bottom: 30,
    alignSelf: "center",
    zIndex: 3,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  dotActive: {
    backgroundColor: "#8B4513",
    width: 20,
  },
  dotInactive: {
    backgroundColor: "#DDD",
  },
});
