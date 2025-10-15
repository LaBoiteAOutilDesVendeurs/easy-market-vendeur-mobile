import { useFocusEffect } from '@react-navigation/native';
import { Button, Image } from "@rneui/themed";
import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from 'expo-web-browser';
import moment from 'moment';
import * as React from "react";
import { BackHandler, Dimensions, PanResponder, ScrollView, TouchableOpacity } from 'react-native';
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { useUser } from "../../../redux/root";
import { BoldText, NormalText } from "../../../shared/Texts";
import { useExpenseStore } from '../../../stores/expenseStore';
import { AppColors } from '../../../theme/theme';
import { ApiUrl } from '../../../utils/api/URL';

const DetailDepense = () => {
  const params = useLocalSearchParams();
  const fromNotifications = params.fromNotifications === 'true';
  const [currentExpenseId, setCurrentExpenseId] = React.useState(Number(params.id));
  
  // Récupérer toutes les dépenses et la dépense actuelle
  const expenses = useExpenseStore((state) => state.expenses);
  const expense = expenses.find(e => e.id === currentExpenseId);
  
  // Trier les dépenses par date (plus récentes en premier) pour la navigation
  const sortedExpenses = React.useMemo(() => {
    return [...expenses].sort((a, b) => {
      const dateA = moment(a.date_ajout_personnalise || a.date);
      const dateB = moment(b.date_ajout_personnalise || b.date);
      return dateB.diff(dateA); // Tri décroissant
    });
  }, [expenses]);
  
  // Trouver l'index de la dépense actuelle
  const currentIndex = React.useMemo(() => {
    return sortedExpenses.findIndex(e => e.id === currentExpenseId);
  }, [sortedExpenses, currentExpenseId]);
  
  // Fonction pour naviguer vers le dépense suivant/précédent
  const navigateToExpense = React.useCallback((direction: 'next' | 'previous') => {
    if (direction === 'next' && currentIndex < sortedExpenses.length - 1) {
      const nextExpense = sortedExpenses[currentIndex + 1];
      setCurrentExpenseId(nextExpense.id);
      console.log(`📱 Navigation vers la dépense suivante: ${nextExpense.title}`);
    } else if (direction === 'previous' && currentIndex > 0) {
      const previousExpense = sortedExpenses[currentIndex - 1];
      setCurrentExpenseId(previousExpense.id);
      console.log(`📱 Navigation vers la dépense précédente: ${previousExpense.title}`);
    } else {
      console.log(`📱 Impossible de naviguer vers ${direction} - limites atteintes`);
    }
  }, [currentIndex, sortedExpenses]);
  
  // État pour l'indication visuelle du swipe
  const [swipeDirection, setSwipeDirection] = React.useState<'left' | 'right' | null>(null);
  
  // PanResponder pour détecter les gestes de swipe
  const panResponder = React.useMemo(() => 
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Détecter un swipe horizontal significatif
        const isHorizontalSwipe = Math.abs(gestureState.dx) > Math.abs(gestureState.dy) && Math.abs(gestureState.dx) > 50;
        
        if (isHorizontalSwipe) {
          // Indiquer la direction du swipe
          if (gestureState.dx > 0) {
            setSwipeDirection('right');
          } else {
            setSwipeDirection('left');
          }
        }
        
        return isHorizontalSwipe;
      },
      onPanResponderRelease: (_, gestureState) => {
        const { dx } = gestureState;
        const screenWidth = Dimensions.get('window').width;
        
        // Seuil pour déclencher la navigation (30% de l'écran)
        const threshold = screenWidth * 0.3;
        
        // Réinitialiser l'indication visuelle
        setSwipeDirection(null);
        
        if (dx > threshold) {
          // Swipe vers la droite - dépense précédent
          navigateToExpense('previous');
        } else if (dx < -threshold) {
          // Swipe vers la gauche - dépense suivant
          navigateToExpense('next');
        }
      },
      onPanResponderTerminate: () => {
        // Réinitialiser l'indication visuelle si le geste est annulé
        setSwipeDirection(null);
      },
    }), [navigateToExpense]
  );

  const isPDF = expense?.file?.toLowerCase().endsWith('.pdf');

  const handleFilePress = async () => {
    if (expense?.file) {
      if (isPDF) {
        await WebBrowser.openBrowserAsync(expense.file);
      } else {
        // Pour les images, on utilise aussi WebBrowser pour les ouvrir dans le navigateur
        const imageUrl = getImageUrl(expense.file);
        if (imageUrl) {
          await WebBrowser.openBrowserAsync(imageUrl);
        }
      }
    }
  };

  const getImageUrl = (fileUrl: string | null) => {
    if (!fileUrl) return null;
    // Si l'URL est déjà complète, la retourner telle quelle
    if (fileUrl.startsWith('http')) {
      return fileUrl;
    }
    // Sinon, s'assurer que le chemin commence correctement
    return `${ApiUrl}/mediafiles/pieces_justificatives/${fileUrl.split('/').pop()}`;
  };

  const renderFileContent = () => {
    // Vérifier si le fichier existe et n'est pas vide
    if (!expense?.file || expense.file === '' || expense.file === null) {
      return (
        <Image
          source={require("../../../assets/icon.png")}
          style={{
            width: 350,
            height: 300,
          }}
          resizeMode="cover"
        />
      );
    }

    if (isPDF) {
      return (
        <FdbView 
          style={{
            width: 100,
            height: 100,
          }}
        >
          <Image 
            source={require("../../../assets/icons/pdf-icon.png")}
            style={{
              width: 100,
              height: 100,
              marginBottom: 10
            }}
            resizeMode="cover"
          />
          <NormalText style={{ color: '#666' }}>
            Appuyer pour ouvrir le PDF
          </NormalText>
        </FdbView>
      );
    }

    const imageUri = getImageUrl(expense.file);
    console.log("URL finale de l'image:", imageUri);

    if (!imageUri) {
      return (
        <Image
          source={require("../../../assets/icons/icon.png")}
          style={{
            width: 100,
            height: 100,
          }}
          resizeMode="cover"
        />
      );
    }

    return (
      <Image
        source={{ uri: imageUri }}
        style={{
          width: 350,
          height: 300,
        }}
        resizeMode="cover"
        onError={(error) => {
          console.error("Erreur de chargement de l'image:", error.nativeEvent);
        }}
      />
    );
  };

  if (!expense) {
    return (
      <>
        <StackScreen leftIcon title="Détail" />
        <FdbView flex ai="center" jc="center">
          <NormalText>Cette dépense n'existe pas</NormalText>
        </FdbView>
      </>
    );
  }
  const user = useUser();
  const isSubSeller = !!user?.proprietaire;

  // Gérer le bouton retour natif (Android)
  useFocusEffect(
    React.useCallback(() => {
             const onBackPress = () => {
         if (fromNotifications) {
           // Si on vient des notifications, retourner à l'écran notifications
           // Utiliser replace pour éviter la boucle de navigation
           router.replace("/(profile)/notifications");
           return true; // Empêcher le comportement par défaut
         }
         return false; // Laisser le comportement par défaut
       };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => backHandler.remove();
    }, [fromNotifications])
  );

  return (
    <>
      <StackScreen 
        leftIcon 
        title={`Détail (${currentIndex + 1}/${sortedExpenses.length})`}
        onLeftIconPress={() => {
          if (fromNotifications) {
            // Si on vient des notifications, retourner à l'écran notifications
            // Utiliser replace pour éviter la boucle de navigation
            router.replace("/(profile)/notifications");
          } else {
            // Sinon, retourner à l'écran des Dépense comme avant
            router.push("/(tabs)/(modules)/depenses");
          }
        }}
        rightButtons={
          <>
            {/* Boutons de navigation */}
            <TouchableOpacity
              onPress={() => navigateToExpense('previous')}
              disabled={currentIndex <= 0}
              style={{
                opacity: currentIndex <= 0 ? 0.3 : 1,
                paddingHorizontal: 8,
                paddingVertical: 5,
                marginRight: 5,
                backgroundColor: currentIndex <= 0 ? '#F5F5F5' : '#E3F2FD',
                borderRadius: 5,
              }}
            >
              <NormalText style={{ 
                color: currentIndex <= 0 ? '#999' : '#1976D2',
                fontSize: 10,
                fontWeight: 'bold'
              }}>
                ←
              </NormalText>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => navigateToExpense('next')}
              disabled={currentIndex >= sortedExpenses.length - 1}
              style={{
                opacity: currentIndex >= sortedExpenses.length - 1 ? 0.3 : 1,
                paddingHorizontal: 8,
                paddingVertical: 5,
                marginRight: 10,
                backgroundColor: currentIndex >= sortedExpenses.length - 1 ? '#F5F5F5' : '#E3F2FD',
                borderRadius: 5,
              }}
            >
              <NormalText style={{ 
                color: currentIndex >= sortedExpenses.length - 1 ? '#999' : '#1976D2',
                fontSize: 10,
                fontWeight: 'bold'
              }}>
                →
              </NormalText>
            </TouchableOpacity>
            
            <Button
              title="Annuler"
              type="clear"
              titleStyle={{ color: "#D80027", fontSize: 12 }}
              buttonStyle={{
                width: 90,
                height: 35,
                borderRadius: 10,
                marginRight: 10,
                backgroundColor: "white",
                borderWidth: 1,
                borderColor: "#D80027",
                padding: 0,
              }}
              onPress={() => {
                if (fromNotifications) {
                  // Si on vient des notifications, retourner à l'écran notifications
                  // Utiliser replace pour éviter la boucle de navigation
                  router.replace("/(profile)/notifications");
                } else {
                  // Sinon, utiliser le comportement par défaut
                  router.back();
                }
              }}
            />
            <Button
              title="Modifier"
              type="clear"
              titleStyle={{ color: "white", fontSize: 12 }}
              buttonStyle={{ 
                width: 90,
                height: 35,
                borderRadius: 10,
                backgroundColor: "#012163",
                padding: 0,
              }}
              onPress={() => {
                router.push({
                  pathname: "/(tabs)/(modules)/update-depense",
                  params: { id: expense.id }
                });
              }}
            />
          </>
        }
        containerStyle={{
          backgroundColor: "#FFF",
          borderBottomWidth: 0,
        }}
        titleStyle={{
          color: "#000",
          fontSize: 14,
        }}
      />
      
      {/* Indicateur de swipe */}
      <FdbView 
        row 
        jc="center" 
        ai="center" 
        py={10}
        style={{ 
          backgroundColor: swipeDirection === 'left' ? '#E3F2FD' : 
                          swipeDirection === 'right' ? '#FFF3E0' : '#F8F9FA' 
        }}
      >
        <NormalText style={{ 
          color: swipeDirection === 'left' ? '#1976D2' : 
                 swipeDirection === 'right' ? '#F57C00' : '#666', 
          fontSize: 12,
          fontWeight: swipeDirection ? 'bold' : 'normal'
        }}>
          {sortedExpenses.length <= 1 ? 'Une seule dépense disponible' :
           swipeDirection === 'left' ? '← dépense suivante' :
           swipeDirection === 'right' ? 'dépense précédente →' :
           'Swipez vers la gauche ou la droite pour naviguer'}
        </NormalText>
      </FdbView>
      
      <ScrollView {...panResponder.panHandlers}>
        <FdbView flex px={20} py={20}>
          <TouchableOpacity 
            onPress={handleFilePress}
            activeOpacity={0.7}
          >
            <FdbView 
              style={{
                width: '100%',
                height: 300,
                borderRadius: 10,
                marginBottom: 20,
                backgroundColor: '#F5F5F5',
                overflow: 'hidden',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {renderFileContent()}
            </FdbView>
          </TouchableOpacity>

          <BoldText style={{ 
            fontSize: 18,
            marginBottom: 25,
          }}>
            {expense.title}
          </BoldText>

          <FdbView style={{ gap: 15, backgroundColor: 'white', padding: 15, borderRadius: 10 }}>
            <FdbView row jc="space-between" ai="center">
              <NormalText style={{ color: 'black' }}>Montant</NormalText>
              <BoldText>{expense.amount} XOF</BoldText>
            </FdbView>

            <FdbView row jc="space-between" ai="center">
              <NormalText style={{ color: 'black' }}>Type de dépense</NormalText>
              <BoldText>{expense.type === 'autre' && expense.custom_type ? expense.custom_type : expense.type}</BoldText>
            </FdbView>

            <FdbView row jc="space-between" ai="center">
              <NormalText style={{ color: 'black' }}>Moyen de paiement</NormalText>
              <BoldText>{expense.paymentMethod}</BoldText>
            </FdbView>

            {!isSubSeller && (
              <FdbView row jc="space-between" ai="center">
                <NormalText style={{ color: 'black' }}>Créée par</NormalText>
                <BoldText style={{ color: AppColors.primary, fontSize: 13 }}>
                  {expense.vendeur_prenom || 'N/A'} {expense.vendeur_nom || 'N/A'} 
                </BoldText>
              </FdbView>
            )}
  
          </FdbView>

          <FdbView mt={30}>
            <NormalText style={{ color: '#666' }}>
              {`Date d'ajout de la dépense : `}
              <BoldText style={{ color: 'black', fontSize: 13 }}>
                { moment(expense.date_ajout_personnalise || expense.date).format('DD MMMM YYYY [à] HH:mm')}
              </BoldText>
            </NormalText>
            {!isSubSeller && expense.updated_at && (
              <>
                <NormalText style={{ color: '#666', marginTop: 10}}>
                  {(() => {
                    // Si le dépense a été modifié
                    if (expense.modified_by_nom && expense.modified_by_prenom) {
                      return (
                        <>
                          {`Modifié par : `}
                          <BoldText style={{ color: AppColors.primary, fontSize: 13 }}>
                            {`${expense.modified_by_prenom} ${expense.modified_by_nom}`}
                          </BoldText>
                          {` le `}
                          <BoldText style={{ color: AppColors.primary, fontSize: 13 }}>
                            {`${moment(expense.updated_at).format('DD MMMM YYYY [à] HH:mm')}`}
                          </BoldText>
                        </>
                      );
                    } else {
                      // Dépense non modifiée
                      return (
                        <>
                          {`Date de la dernière modification : `}
                          <BoldText style={{ color: 'black', fontSize: 13}}>
                            {"Aucune modification"}
                          </BoldText>
                        </>
                      );
                    }
                  })()}
                </NormalText>
              </>
            )}
          </FdbView>  
        </FdbView>
      </ScrollView>
    </>
  );
};

export default DetailDepense;