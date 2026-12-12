import type { TabScreenProps } from '@navigation/types';
import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { Input, Text, Spacer } from '@components/atoms';

import { Header } from '@components/organisms';
import { useDebounce } from '@hooks/useDebounce';
import { AppConstant } from '@services/AppConstant';
import { useAppDispatch, useAppSelector } from '@store/redux/hooks';
import { PhotoList } from '../components/PhotoList';
import { fetchPhotos } from '../store/homeSlice';

export const HomeScreen = ({ navigation }: TabScreenProps<'Home'>) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { photos, page, isLoading, isRefreshing, isLoadingMore, hasMore } =
    useAppSelector(state => state.home);

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 250);

  useEffect(() => {
    AppConstant.setCurrentHomeScreenPageId(page);
  }, [page]);

  useEffect(() => {
    const promise = dispatch(fetchPhotos({ page: 1 }));
    return () => {
      promise.abort();
    };
  }, [dispatch]);

  const handleRefresh = () => {
    void dispatch(fetchPhotos({ page: 1, isRefresh: true }));
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore) {
      void dispatch(fetchPhotos({ page: page + 1 }));
    }
  };

  const filteredPhotos = photos.filter(
    photo =>
      photo.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      String(photo.albumId).includes(debouncedSearch),
  );

  return (
    <View style={styles.container}>
      <Header
        title={t('home.title')}
        subtitle={t('home.subtitle')}
        rightElement={
          <Text variant="caption" tone="textMuted">
            v{AppConstant.appVersion}
          </Text>
        }
      />

      <View style={styles.searchContainer}>
        <Input
          placeholder={t('home.searchPlaceholder')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
          testID="home-input-search"
        />
        <Spacer size="xs" />
        <TouchableOpacity
          style={styles.labCard}
          onPress={() => navigation.navigate('TabViewDemo')}
          testID="btn-navigate-features-lab"
        >
          <Text variant="caption" weight="bold">
            {t('home.labLink')}
          </Text>
        </TouchableOpacity>
        <Spacer size="xs" />
        <TouchableOpacity
          style={styles.mediaShowcaseCard}
          onPress={() => navigation.navigate('MediaShowcase')}
          testID="btn-navigate-media-showcase"
        >
          <Text
            variant="caption"
            weight="bold"
            style={styles.mediaShowcaseText}
          >
            🎬 Video Toolkit Showcase (OTT / Reels / Live)
          </Text>
        </TouchableOpacity>
      </View>

      <PhotoList
        photos={filteredPhotos}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        isLoadingMore={isLoadingMore}
        hasMore={hasMore}
        onRefresh={handleRefresh}
        onLoadMore={handleLoadMore}
        onPhotoPress={photo => {
          navigation.navigate('ProductDetail', {
            productId: String(photo.id),
            title: photo.title,
          });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create(theme => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  searchContainer: {
    paddingHorizontal: {
      xs: theme.spacing.md,
      md: theme.spacing.lg,
    },
    paddingTop: theme.spacing.sm,
    alignSelf: {
      lg: 'center',
    },
    width: {
      lg: '100%',
    },
    maxWidth: {
      lg: 960,
    },
  },
  labCard: {
    backgroundColor: theme.colors.primaryLight,
    borderRadius: theme.borderRadius.sm,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
  },
  mediaShowcaseCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.sm,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
  },
  mediaShowcaseText: {
    color: theme.colors.card,
  },
}));

export default HomeScreen;
