/**
 * Mock DataStore implementation that uses in-memory data.
 * This allows running the app without a real Firebase backend.
 */

import {provides} from '@toolkit/core/providers/Providers';
import {Opt} from '@toolkit/core/util/Types';
import {
  BaseModel,
  DataStore,
  DataStoreFactory,
  DataStoreFactoryKey,
  GetAllOpts,
  GetOpts,
  ModelClass,
  ModelUtil,
  MutateOpts,
  QueryOpts,
  Updater,
} from '@toolkit/data/DataStore';
import {DataCallback, DataOp} from '@toolkit/data/DataCache';
import {Minder, Project} from '../common/Minder';

// Generate sample minders data
const SAMPLE_MINDERS: Partial<Minder>[] = [
  {
    id: 'minder-1',
    title: 'Review Q4 planning document',
    text: 'Go through the quarterly planning doc and provide feedback by EOD',
    priority: 'high',
    state: 'active',
    pinned: true,
    dueDate: Date.now() + 86400000,
    project: 'work',
    tags: ['planning', 'urgent'],
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000,
  },
  {
    id: 'minder-2',
    title: 'Buy groceries',
    text: 'Milk, eggs, bread, vegetables, fruits',
    priority: 'medium',
    state: 'new',
    pinned: false,
    dueDate: Date.now() + 86400000 * 2,
    project: 'personal',
    tags: ['shopping'],
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 86400000,
  },
  {
    id: 'minder-3',
    title: 'Schedule dentist appointment',
    text: 'Call Dr. Smith for a checkup',
    priority: 'low',
    state: 'waiting',
    pinned: false,
    project: 'personal',
    tags: ['health'],
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'minder-4',
    title: 'Prepare presentation for Monday',
    text: 'Create slides for team sync meeting',
    priority: 'high',
    state: 'active',
    pinned: true,
    dueDate: Date.now() + 86400000 * 3,
    project: 'work',
    tags: ['presentation', 'meeting'],
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now(),
  },
  {
    id: 'minder-5',
    title: 'Read "Atomic Habits"',
    text: 'Finish reading the book this month',
    priority: 'low',
    state: 'active',
    pinned: false,
    project: 'personal',
    tags: ['reading', 'self-improvement'],
    createdAt: Date.now() - 86400000 * 10,
    updatedAt: Date.now() - 86400000 * 7,
  },
  {
    id: 'minder-6',
    title: 'Fix bug in login flow',
    text: 'Users report occasional login failures - investigate',
    priority: 'high',
    state: 'new',
    pinned: false,
    dueDate: Date.now(),
    project: 'work',
    tags: ['bug', 'critical'],
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now() - 3600000,
  },
  {
    id: 'minder-7',
    title: 'Plan weekend trip',
    text: 'Research destinations and book accommodation',
    priority: 'medium',
    state: 'new',
    pinned: false,
    dueDate: Date.now() + 86400000 * 5,
    project: 'personal',
    tags: ['travel', 'fun'],
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'minder-8',
    title: 'Update resume',
    text: 'Add recent projects and skills',
    priority: 'medium',
    state: 'done',
    pinned: false,
    project: 'personal',
    tags: ['career'],
    createdAt: Date.now() - 86400000 * 14,
    updatedAt: Date.now() - 86400000,
  },
];

const SAMPLE_PROJECTS: Partial<Project>[] = [
  {
    id: 'work',
    name: 'Work',
    color: '#4285F4',
    icon: 'briefcase',
    createdAt: Date.now() - 86400000 * 30,
    updatedAt: Date.now() - 86400000 * 30,
  },
  {
    id: 'personal',
    name: 'Personal',
    color: '#34A853',
    icon: 'home',
    createdAt: Date.now() - 86400000 * 30,
    updatedAt: Date.now() - 86400000 * 30,
  },
];

// In-memory data storage keyed by model name
const dataStore: Record<string, Map<string, any>> = {
  minders: new Map(SAMPLE_MINDERS.map(m => [m.id!, m])),
  projects: new Map(SAMPLE_PROJECTS.map(p => [p.id!, p])),
};

// Helper to simulate network delay
async function simulateDelay(ms: number = 100): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Generate a unique ID
function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a mock DataStore for a given model type
 */
function mockStore<T extends BaseModel>(
  entityType: ModelClass<T>,
  dataStores: DataStoreFactory,
): DataStore<T> {
  const modelName = ModelUtil.getName(entityType);

  // Ensure data store exists for this model
  if (!dataStore[modelName]) {
    dataStore[modelName] = new Map();
  }

  const store = dataStore[modelName];

  async function get(id: string, opts?: GetOpts): Promise<Opt<T>> {
    await simulateDelay();
    const data = store.get(id);
    if (!data) return null;
    return {...data, id} as T;
  }

  async function required(id: string, opts?: GetOpts): Promise<T> {
    const value = await get(id, opts);
    if (!value) {
      throw Error(`Item ID ${id} not found`);
    }
    return value;
  }

  async function getAll(opts?: GetAllOpts<T>): Promise<T[]> {
    return query(opts);
  }

  async function query(opts: QueryOpts<T> = {}): Promise<T[]> {
    await simulateDelay();
    let results = Array.from(store.values()) as T[];

    // Apply where clauses
    if (opts.where) {
      for (const where of opts.where) {
        results = results.filter((item: any) => {
          const fieldValue = item[where.field];
          switch (where.op) {
            case '==':
              return fieldValue === where.value;
            case '!=':
              return fieldValue !== where.value;
            case '<':
              return fieldValue < where.value;
            case '<=':
              return fieldValue <= where.value;
            case '>':
              return fieldValue > where.value;
            case '>=':
              return fieldValue >= where.value;
            case 'in':
              return (where.value as any[]).includes(fieldValue);
            case 'not-in':
              return !(where.value as any[]).includes(fieldValue);
            default:
              return true;
          }
        });
      }
    }

    // Apply ordering
    if (opts.order) {
      for (const order of [...opts.order].reverse()) {
        results.sort((a: any, b: any) => {
          const aVal = a[order.field];
          const bVal = b[order.field];
          const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
          return order.dir === 'desc' ? -cmp : cmp;
        });
      }
    }

    // Apply limit
    if (opts.limit?.size) {
      results = results.slice(0, opts.limit.size);
    }

    return results;
  }

  async function create(v: Updater<T>, opts: MutateOpts = {}): Promise<T> {
    await simulateDelay();
    const value = {...v} as T;
    const id = value.id ?? generateId(modelName);
    const now = Date.now();
    value.id = id;
    value.createdAt = value.createdAt ?? now;
    value.updatedAt = value.updatedAt ?? now;

    store.set(id, value);
    return value;
  }

  async function update(v: Updater<T>, opts: MutateOpts = {}): Promise<T> {
    await simulateDelay();
    if (!v.id) {
      throw Error('Must have an ID to update');
    }

    const existing = store.get(v.id);
    if (!existing) {
      throw Error(`Item ${v.id} not found`);
    }

    const now = Date.now();
    const updated = {...existing, ...v, updatedAt: now};
    store.set(v.id, updated);
    return updated;
  }

  async function remove(id: string, opts: MutateOpts = {}): Promise<void> {
    await simulateDelay();
    store.delete(id);
  }

  function listen(id: string, fn: DataCallback): () => void {
    // For mock, we don't implement real-time updates
    return () => {};
  }

  async function putCache(id: string, op: DataOp, value: T): Promise<void> {
    // No-op for mock
  }

  return {
    get,
    required,
    create,
    update,
    remove,
    query,
    getAll,
    listen,
    putCache,
  };
}

/**
 * Provider function for mock data stores
 */
function provideMockDataStores(): DataStoreFactory {
  const factory: DataStoreFactory = {
    get: <T extends BaseModel>(dataType: ModelClass<T>): DataStore<T> => {
      return mockStore(dataType, factory);
    },
  };
  return factory;
}

/**
 * Mock DataStore provider - replaces Firebase with in-memory storage
 */
export const MockDataStore = provides(DataStoreFactoryKey, provideMockDataStores);
