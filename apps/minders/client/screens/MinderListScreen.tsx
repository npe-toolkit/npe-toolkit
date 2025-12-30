import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useDataStore} from '@toolkit/data/DataStore';
import {useLoad} from '@toolkit/core/util/UseLoad';
import {Screen} from '@toolkit/ui/screen/Screen';
import {Minder, MinderPriority, MinderState} from '../../common/Minder';

const PRIORITY_COLORS: Record<MinderPriority, string> = {
  high: '#EA4335',
  medium: '#FBBC04',
  low: '#34A853',
};

const STATE_LABELS: Record<MinderState, string> = {
  new: 'New',
  active: 'In Progress',
  waiting: 'Waiting',
  done: 'Done',
};

type MinderItemProps = {
  minder: Minder;
  onPress: () => void;
};

function MinderItem({minder, onPress}: MinderItemProps) {
  const priorityColor = PRIORITY_COLORS[minder.priority];
  const isDone = minder.state === 'done';

  return (
    <TouchableOpacity style={S.minderItem} onPress={onPress}>
      <View style={[S.priorityIndicator, {backgroundColor: priorityColor}]} />
      <View style={S.minderContent}>
        <View style={S.minderHeader}>
          <Text
            style={[S.minderTitle, isDone && S.minderTitleDone]}
            numberOfLines={1}>
            {minder.pinned && '📌 '}
            {minder.title}
          </Text>
          <View style={[S.stateBadge, isDone && S.stateBadgeDone]}>
            <Text style={[S.stateText, isDone && S.stateTextDone]}>
              {STATE_LABELS[minder.state]}
            </Text>
          </View>
        </View>
        {minder.text && (
          <Text style={S.minderText} numberOfLines={2}>
            {minder.text}
          </Text>
        )}
        <View style={S.minderMeta}>
          {minder.project && (
            <View style={S.projectTag}>
              <Text style={S.projectText}>{minder.project}</Text>
            </View>
          )}
          {minder.tags && minder.tags.length > 0 && (
            <View style={S.tagsContainer}>
              {minder.tags.slice(0, 2).map((tag, idx) => (
                <View key={idx} style={S.tag}>
                  <Text style={S.tagText}>#{tag}</Text>
                </View>
              ))}
            </View>
          )}
          {minder.dueDate && (
            <Text style={S.dueDate}>
              Due: {new Date(minder.dueDate).toLocaleDateString()}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

function MinderListScreen() {
  const minderStore = useDataStore(Minder);

  const {minders} = useLoad(
    async () => {
      const allMinders = await minderStore.query({
        order: [
          {field: 'pinned', dir: 'desc'},
          {field: 'updatedAt', dir: 'desc'},
        ],
      });
      return {minders: allMinders};
    },
    [minderStore],
  );

  const pinnedMinders = minders.filter(m => m.pinned);
  const activeMinders = minders.filter(
    m => !m.pinned && m.state !== 'done',
  );
  const doneMinders = minders.filter(m => m.state === 'done');

  const handleMinderPress = (minder: Minder) => {
    console.log('Selected minder:', minder.title);
  };

  const renderSection = (title: string, items: Minder[], showEmpty = false) => {
    if (items.length === 0 && !showEmpty) return null;
    return (
      <View style={S.section}>
        <Text style={S.sectionTitle}>{title}</Text>
        {items.length === 0 ? (
          <Text style={S.emptyText}>No items</Text>
        ) : (
          items.map(minder => (
            <MinderItem
              key={minder.id}
              minder={minder}
              onPress={() => handleMinderPress(minder)}
            />
          ))
        )}
      </View>
    );
  };

  return (
    <View style={S.container}>
      <View style={S.header}>
        <Text style={S.headerTitle}>My Minders</Text>
        <Text style={S.headerSubtitle}>
          {minders.length} tasks ({doneMinders.length} completed)
        </Text>
      </View>

      <FlatList
        data={[]}
        renderItem={() => null}
        ListHeaderComponent={
          <>
            {renderSection('📌 Pinned', pinnedMinders)}
            {renderSection('🔥 Active', activeMinders, true)}
            {renderSection('✅ Completed', doneMinders)}
          </>
        }
        contentContainerStyle={S.listContent}
      />

      <TouchableOpacity style={S.fab}>
        <Text style={S.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const S = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#4285F4',
    paddingHorizontal: 20,
    paddingVertical: 24,
    paddingTop: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  listContent: {
    paddingBottom: 80,
  },
  section: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  emptyText: {
    color: '#999',
    fontStyle: 'italic',
    paddingVertical: 16,
    textAlign: 'center',
  },
  minderItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    overflow: 'hidden',
  },
  priorityIndicator: {
    width: 4,
  },
  minderContent: {
    flex: 1,
    padding: 16,
  },
  minderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  minderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  minderTitleDone: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  stateBadge: {
    backgroundColor: '#E8F0FE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  stateBadgeDone: {
    backgroundColor: '#E6F4EA',
  },
  stateText: {
    fontSize: 11,
    color: '#4285F4',
    fontWeight: '500',
  },
  stateTextDone: {
    color: '#34A853',
  },
  minderText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  minderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  projectTag: {
    backgroundColor: '#4285F4',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  projectText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  tag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 11,
    color: '#666',
  },
  dueDate: {
    fontSize: 11,
    color: '#999',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4285F4',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  fabText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '300',
  },
});

MinderListScreen.title = 'Minders';
MinderListScreen.id = 'minders.list';

export default MinderListScreen as Screen<{}>;
