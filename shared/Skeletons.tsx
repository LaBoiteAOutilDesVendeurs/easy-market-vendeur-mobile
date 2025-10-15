import React, { useMemo } from 'react';
import { Animated, Easing, View } from 'react-native';
import { FdbView } from '../components/Utils';
import { DIMENSIONS } from '../constants/constants';
import { AppColors } from '../theme/theme';

// Animation de shimmer pour les skeletons
const ShimmerAnimation = React.memo(({ children }: { children: React.ReactNode }) => {
  const shimmerValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.timing(shimmerValue, {
        toValue: 1,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    shimmerAnimation.start();

    return () => shimmerAnimation.stop();
  }, [shimmerValue]);

  const translateX = shimmerValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-DIMENSIONS.width, DIMENSIONS.width],
  });

  return (
    <View style={{ overflow: 'hidden' }}>
      {children}
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(255, 255, 255, 0.6)',
          transform: [{ translateX }],
        }}
      />
    </View>
  );
});

ShimmerAnimation.displayName = 'ShimmerAnimation';

// Skeleton de base
const BaseSkeleton = React.memo(({ 
  width, 
  height, 
  borderRadius = 8,
  style 
}: { 
  width: number | string; 
  height: number | string; 
  borderRadius?: number;
  style?: any;
}) => (
  <ShimmerAnimation>
    <View
      style={[
        {
          width,
          height,
          backgroundColor: '#E0E0E0',
          borderRadius,
        },
        style,
      ]}
    />
  </ShimmerAnimation>
));

BaseSkeleton.displayName = 'BaseSkeleton';

// Skeleton pour les cartes de commande
export const OrderSkeleton = React.memo(() => {
  const cardStyle = useMemo(() => ({
    backgroundColor: '#FFF',
    padding: 15,
    marginHorizontal: 10,
    marginVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAEAEA',
  }), []);

  return (
    <View style={cardStyle}>
      <FdbView row jc="space-between" ai="flex-start" mb={10}>
        <FdbView flex={1} pr={10}>
          <BaseSkeleton width="80%" height={16} style={{ marginBottom: 8 }} />
          <BaseSkeleton width="60%" height={14} style={{ marginBottom: 8 }} />
          <BaseSkeleton width="40%" height={12} />
        </FdbView>
        <FdbView ai="flex-end">
          <BaseSkeleton width={60} height={18} style={{ marginBottom: 8 }} />
          <BaseSkeleton width={40} height={12} />
        </FdbView>
      </FdbView>
    </View>
  );
});

OrderSkeleton.displayName = 'OrderSkeleton';

// Skeleton pour les cartes de produit
export const ProductSkeleton = React.memo(() => {
  const cardStyle = useMemo(() => ({
    backgroundColor: '#FFF',
    padding: 15,
    marginHorizontal: 5,
    marginVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    width: DIMENSIONS.width * 0.45,
  }), []);

  return (
    <View style={cardStyle}>
      <BaseSkeleton 
        width="100%" 
        height={120} 
        borderRadius={8}
        style={{ marginBottom: 10 }}
      />
      <BaseSkeleton width="90%" height={16} style={{ marginBottom: 8 }} />
      <BaseSkeleton width="70%" height={14} style={{ marginBottom: 8 }} />
      <FdbView row jc="space-between" ai="center">
        <BaseSkeleton width={60} height={16} />
        <BaseSkeleton width={40} height={12} />
      </FdbView>
    </View>
  );
});

ProductSkeleton.displayName = 'ProductSkeleton';

// Skeleton pour les dépenses
export const ExpenseSkeleton = React.memo(() => {
  const cardStyle = useMemo(() => ({
    backgroundColor: '#FFF',
    padding: 15,
    marginHorizontal: 10,
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAEAEA',
  }), []);

  return (
    <View style={cardStyle}>
      <FdbView row jc="space-between" ai="flex-start">
        <FdbView flex={1} pr={10}>
          <BaseSkeleton width="85%" height={16} style={{ marginBottom: 8 }} />
          <BaseSkeleton width="65%" height={14} style={{ marginBottom: 8 }} />
          <BaseSkeleton width="45%" height={12} />
        </FdbView>
        <FdbView ai="flex-end">
          <BaseSkeleton width={80} height={18} style={{ marginBottom: 8 }} />
          <FdbView row ai="center">
            <BaseSkeleton width={20} height={20} borderRadius={10} style={{ marginRight: 15 }} />
            <BaseSkeleton width={20} height={20} borderRadius={10} />
          </FdbView>
        </FdbView>
      </FdbView>
    </View>
  );
});

ExpenseSkeleton.displayName = 'ExpenseSkeleton';

// Skeleton pour le dashboard
export const DashboardSkeleton = React.memo(() => {
  const containerStyle = useMemo(() => ({
    padding: 15,
  }), []);

  return (
    <View style={containerStyle}>
      {/* Statistiques */}
      <FdbView row jc="space-between" mb={20}>
        <BaseSkeleton width={DIMENSIONS.width * 0.45} height={80} borderRadius={12} />
        <BaseSkeleton width={DIMENSIONS.width * 0.45} height={80} borderRadius={12} />
      </FdbView>
      
      {/* Graphique */}
      <BaseSkeleton width="100%" height={200} borderRadius={12} style={{ marginBottom: 20 }} />
      
      {/* Liste des commandes */}
      <FdbView mb={10}>
        <BaseSkeleton width="60%" height={20} style={{ marginBottom: 15 }} />
        {Array.from({ length: 3 }).map((_, index) => (
          <OrderSkeleton key={index} />
        ))}
      </FdbView>
    </View>
  );
});

DashboardSkeleton.displayName = 'DashboardSkeleton';

// Skeleton pour les listes
export const ListSkeleton = React.memo(({ 
  count = 5, 
  type = 'order' 
}: { 
  count?: number; 
  type?: 'order' | 'product' | 'expense';
}) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'product':
        return <ProductSkeleton />;
      case 'expense':
        return <ExpenseSkeleton />;
      default:
        return <OrderSkeleton />;
    }
  };

  return (
    <FdbView>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index}>
          {renderSkeleton()}
        </View>
      ))}
    </FdbView>
  );
});

ListSkeleton.displayName = 'ListSkeleton';

// Skeleton pour les détails
export const DetailSkeleton = React.memo(() => {
  const containerStyle = useMemo(() => ({
    padding: 15,
  }), []);

  return (
    <View style={containerStyle}>
      {/* Image principale */}
      <BaseSkeleton width="100%" height={200} borderRadius={12} style={{ marginBottom: 20 }} />
      
      {/* Titre */}
      <BaseSkeleton width="80%" height={24} style={{ marginBottom: 15 }} />
      
      {/* Description */}
      <BaseSkeleton width="100%" height={16} style={{ marginBottom: 8 }} />
      <BaseSkeleton width="90%" height={16} style={{ marginBottom: 8 }} />
      <BaseSkeleton width="70%" height={16} style={{ marginBottom: 20 }} />
      
      {/* Informations */}
      <FdbView row jc="space-between" mb={15}>
        <BaseSkeleton width="40%" height={18} />
        <BaseSkeleton width="30%" height={18} />
      </FdbView>
      
      {/* Boutons */}
      <FdbView row jc="space-between">
        <BaseSkeleton width="45%" height={50} borderRadius={25} />
        <BaseSkeleton width="45%" height={50} borderRadius={25} />
      </FdbView>
    </View>
  );
});

DetailSkeleton.displayName = 'DetailSkeleton';

// Skeleton pour les formulaires
export const FormSkeleton = React.memo(() => {
  const containerStyle = useMemo(() => ({
    padding: 15,
  }), []);

  return (
    <View style={containerStyle}>
      {Array.from({ length: 5 }).map((_, index) => (
        <FdbView key={index} mb={20}>
          <BaseSkeleton width="30%" height={16} style={{ marginBottom: 8 }} />
          <BaseSkeleton width="100%" height={50} borderRadius={8} />
        </FdbView>
      ))}
      
      {/* Bouton de soumission */}
      <BaseSkeleton width="100%" height={50} borderRadius={25} style={{ marginTop: 20 }} />
    </View>
  );
});

FormSkeleton.displayName = 'FormSkeleton';

// Skeleton spécialisé pour l'écran de détail de commande
export const OrderDetailSkeleton = React.memo(() => {
  const containerStyle = useMemo(() => ({
    paddingHorizontal: 10,
    paddingVertical: 10,
    paddingBottom: 80,
  }), []);

  return (
    <View style={containerStyle}>
      {/* Informations client */}
      <View style={{
        backgroundColor: '#F7F7F7',
        padding: 15,
        borderRadius: 5,
        marginBottom: 20,
      }}>
        <BaseSkeleton width="70%" height={20} style={{ marginBottom: 10 }} />
        <FdbView row jc="space-between" style={{ flexWrap: 'wrap' }}>
          <BaseSkeleton width="40%" height={14} style={{ marginBottom: 5 }} />
          <BaseSkeleton width="35%" height={14} style={{ marginBottom: 5 }} />
          <BaseSkeleton width="50%" height={14} />
        </FdbView>
      </View>

      {/* Informations commande */}
      <FdbView row jc="space-between" ai="center" mb={15}>
        <BaseSkeleton width="50%" height={18} />
        <BaseSkeleton width="20%" height={16} />
      </FdbView>

      <View style={{
        backgroundColor: '#F7F7F7',
        padding: 20,
        borderRadius: 5,
        marginBottom: 20,
      }}>
        <FdbView row jc="space-between" mb={10}>
          <BaseSkeleton width="40%" height={16} />
          <BaseSkeleton width="30%" height={14} />
        </FdbView>
        <FdbView row jc="space-between" mb={10}>
          <BaseSkeleton width="35%" height={16} />
          <BaseSkeleton width="25%" height={14} />
        </FdbView>
        <FdbView row jc="space-between" mb={10}>
          <BaseSkeleton width="45%" height={16} />
          <BaseSkeleton width="40%" height={14} />
        </FdbView>
        <FdbView row jc="space-between" mb={10}>
          <BaseSkeleton width="30%" height={16} />
          <BaseSkeleton width="35%" height={14} />
        </FdbView>
        <FdbView row jc="space-between">
          <BaseSkeleton width="25%" height={18} />
          <BaseSkeleton width="30%" height={18} />
        </FdbView>
      </View>

      {/* Statut de livraison */}
      <BaseSkeleton width="40%" height={18} style={{ marginBottom: 15 }} />
      <View style={{
        backgroundColor: '#FFF',
        padding: 20,
        borderRadius: 5,
        marginBottom: 20,
      }}>
        <FdbView row jc="center" ai="center">
          <BaseSkeleton width="60%" height={20} />
        </FdbView>
      </View>

      {/* Dernier règlement */}
      <FdbView row jc="space-between" ai="center" mb={15}>
        <BaseSkeleton width="60%" height={18} />
        <FdbView />
      </FdbView>

      <View style={{
        backgroundColor: '#FFF',
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'rgba(92, 92, 92, .1)',
        marginBottom: 20,
      }}>
        <FdbView row jc="space-between" mb={10}>
          <BaseSkeleton width="30%" height={14} />
          <BaseSkeleton width="20%" height={14} />
          <BaseSkeleton width="25%" height={14} />
        </FdbView>
        <FdbView row jc="space-between" ai="center">
          <FdbView row ai="center" flex>
            <BaseSkeleton width={20} height={20} borderRadius={10} style={{ marginRight: 8 }} />
            <BaseSkeleton width="40%" height={16} />
          </FdbView>
          <BaseSkeleton width="25%" height={16} />
          <FdbView row ai="center" jc="flex-end">
            <BaseSkeleton width={20} height={20} borderRadius={10} style={{ marginRight: 8 }} />
            <BaseSkeleton width={20} height={20} borderRadius={10} />
          </FdbView>
        </FdbView>
      </View>

      {/* Produits */}
      <BaseSkeleton width="30%" height={18} style={{ marginBottom: 15 }} />
      
      {/* Liste des produits */}
      {Array.from({ length: 3 }).map((_, index) => (
        <View key={index} style={{
          backgroundColor: '#FFF',
          borderRadius: 10,
          borderWidth: 1,
          borderColor: 'rgba(92, 92, 92, .1)',
          marginBottom: 7,
          flexDirection: 'row',
          alignItems: 'stretch',
        }}>
          <BaseSkeleton 
            width={DIMENSIONS.height * 0.13 - 15} 
            height={DIMENSIONS.height * 0.13} 
          />
          <View style={{ flex: 1, padding: 10 }}>
            <FdbView row jc="space-between" ai="flex-start" mb={8}>
              <BaseSkeleton width="70%" height={14} />
              <FdbView ai="flex-end">
                <BaseSkeleton width={60} height={16} style={{ marginBottom: 4 }} />
                <BaseSkeleton width={40} height={12} />
              </FdbView>
            </FdbView>
            <BaseSkeleton width="50%" height={12} style={{ marginBottom: 8 }} />
            <FdbView row ai="center" mr={10}>
              <BaseSkeleton width={15} height={15} borderRadius={7.5} style={{ marginRight: 5 }} />
              <BaseSkeleton width="30%" height={12} />
            </FdbView>
          </View>
        </View>
      ))}

      {/* Bouton supprimer */}
      <View style={{ marginTop: 15 }}>
        <BaseSkeleton width="25%" height={16} />
      </View>
    </View>
  );
});

OrderDetailSkeleton.displayName = 'OrderDetailSkeleton';

// Skeleton spécialisé pour l'écran de détail de produit
export const ProductDetailSkeleton = React.memo(() => {
  const containerStyle = useMemo(() => ({
    paddingHorizontal: 10,
    paddingVertical: 10,
    paddingBottom: 80,
  }), []);

  return (
    <View style={containerStyle}>
      {/* Images du produit */}
      <BaseSkeleton 
        width="100%" 
        height={DIMENSIONS.height * 0.3} 
        borderRadius={12} 
        style={{ marginBottom: 20 }} 
      />
      
      {/* Titre du produit */}
      <BaseSkeleton width="80%" height={24} style={{ marginBottom: 15 }} />
      
      {/* Prix et informations */}
      <FdbView row jc="space-between" ai="center" mb={15}>
        <BaseSkeleton width="30%" height={20} />
        <BaseSkeleton width="25%" height={18} />
      </FdbView>
      
      {/* Description */}
      <BaseSkeleton width="100%" height={16} style={{ marginBottom: 8 }} />
      <BaseSkeleton width="90%" height={16} style={{ marginBottom: 8 }} />
      <BaseSkeleton width="70%" height={16} style={{ marginBottom: 20 }} />
      
      {/* Informations produit */}
      <View style={{
        backgroundColor: '#F7F7F7',
        padding: 15,
        borderRadius: 8,
        marginBottom: 20,
      }}>
        <FdbView row jc="space-between" mb={10}>
          <BaseSkeleton width="40%" height={16} />
          <BaseSkeleton width="30%" height={16} />
        </FdbView>
        <FdbView row jc="space-between" mb={10}>
          <BaseSkeleton width="35%" height={16} />
          <BaseSkeleton width="25%" height={16} />
        </FdbView>
        <FdbView row jc="space-between">
          <BaseSkeleton width="45%" height={16} />
          <BaseSkeleton width="30%" height={16} />
        </FdbView>
      </View>
      
      {/* Variations */}
      <BaseSkeleton width="40%" height={18} style={{ marginBottom: 15 }} />
      
      {/* Liste des variations */}
      {Array.from({ length: 3 }).map((_, index) => (
        <View key={index} style={{
          backgroundColor: '#FFF',
          borderRadius: 8,
          borderWidth: 1,
          borderColor: 'rgba(92, 92, 92, .1)',
          marginBottom: 10,
          padding: 15,
        }}>
          <FdbView row jc="space-between" ai="center" mb={10}>
            <FdbView row ai="center">
              <BaseSkeleton width={20} height={20} borderRadius={10} style={{ marginRight: 10 }} />
              <BaseSkeleton width="30%" height={16} />
            </FdbView>
            <BaseSkeleton width="20%" height={16} />
          </FdbView>
          
          <FdbView row jc="space-between" ai="center" mb={10}>
            <BaseSkeleton width="25%" height={14} />
            <BaseSkeleton width="20%" height={14} />
            <BaseSkeleton width="15%" height={14} />
          </FdbView>
          
          <FdbView row jc="space-between" ai="center">
            <BaseSkeleton width="30%" height={14} />
            <BaseSkeleton width="25%" height={14} />
          </FdbView>
        </View>
      ))}
      
      {/* Boutons d'action */}
      <FdbView row jc="space-between" mt={20}>
        <BaseSkeleton width="45%" height={50} borderRadius={25} />
        <BaseSkeleton width="45%" height={50} borderRadius={25} />
      </FdbView>
    </View>
  );
});

ProductDetailSkeleton.displayName = 'ProductDetailSkeleton';

// Hook pour gérer l'affichage des skeletons
export const useSkeleton = (loading: boolean, data: any[], skeletonCount: number = 5) => {
  const [hasLoadedOnce, setHasLoadedOnce] = React.useState(false);

  React.useEffect(() => {
    if (!loading && data !== undefined && data !== null) {
      setHasLoadedOnce(true);
    }
  }, [loading, data]);

  const shouldShowSkeleton = useMemo(() => {
    // Si on est en train de charger et qu'on n'a pas de données
    if (loading && (!data || data.length === 0)) {
      return true;
    }
    // Si on n'a jamais chargé de données et qu'on n'en a pas encore
    if (!hasLoadedOnce && (!data || data.length === 0)) {
      return true;
    }
    return false;
  }, [loading, data, hasLoadedOnce]);

  const skeletonData = useMemo(() => 
    shouldShowSkeleton ? Array.from({ length: skeletonCount }) : data,
    [shouldShowSkeleton, skeletonCount, data]
  );

  return {
    shouldShowSkeleton,
    skeletonData,
  };
};

// Composant wrapper pour les skeletons
export const SkeletonWrapper = React.memo(({ 
  loading, 
  children, 
  skeleton, 
  data = [] 
}: { 
  loading: boolean; 
  children: React.ReactNode; 
  skeleton: React.ReactNode;
  data?: any[];
}) => {
  if (loading && data.length === 0) {
    return <>{skeleton}</>;
  }
  
  return <>{children}</>;
});

SkeletonWrapper.displayName = 'SkeletonWrapper';
