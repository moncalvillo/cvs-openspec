// Mock Firebase Admin SDK for tests
jest.mock('./firebase/config', () => {
  // Store for mock data
  const mockData = {
    devices: new Map(),
    rooms: new Map(),
    members: new Map(),
  };

  const mockQuery = {
    get: jest.fn(function() {
      // Return all docs from the mocked collection
      const docs = Array.from(this._docs || []);
      return Promise.resolve({
        empty: docs.length === 0,
        docs: docs.map(doc => ({
          id: doc.id,
          data: () => doc,
          exists: true,
        })),
      });
    }),
    limit: jest.fn(function(n) {
      if (this._docs) {
        this._docs = this._docs.slice(0, n);
      }
      return this;
    }),
    where: jest.fn(function(field, op, value) {
      // Filter docs based on where clause
      if (this._docs) {
        this._docs = this._docs.filter(doc => {
          if (op === '==') return doc[field] === value;
          if (op === '>') return doc[field] > value;
          if (op === '<') return doc[field] < value;
          return true;
        });
      }
      return this;
    }),
    _docs: [],
  };

  const createMockDocRef = (collectionName, docId) => ({
    id: docId,
    get: jest.fn(() => {
      const key = `${collectionName}/${docId}`;
      const data = mockData[collectionName]?.get(docId);
      return Promise.resolve({
        id: docId,
        exists: !!data,
        data: () => data || null,
      });
    }),
    set: jest.fn((data) => {
      if (!mockData[collectionName]) mockData[collectionName] = new Map();
      mockData[collectionName].set(docId, { ...data, id: docId });
      return Promise.resolve();
    }),
    update: jest.fn((updates) => {
      if (!mockData[collectionName]) mockData[collectionName] = new Map();
      const existing = mockData[collectionName].get(docId) || {};
      mockData[collectionName].set(docId, { ...existing, ...updates, id: docId });
      return Promise.resolve();
    }),
    delete: jest.fn(() => {
      mockData[collectionName]?.delete(docId);
      return Promise.resolve();
    }),
    collection: jest.fn((subCollection) => createMockCollectionRef(`${collectionName}/${docId}/${subCollection}`)),
  });

  const createMockCollectionRef = (collectionName) => {
    const query = { ...mockQuery };
    
    return {
      doc: jest.fn((docId) => {
        if (!docId) {
          // Generate a random ID for new documents
          docId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }
        return createMockDocRef(collectionName, docId);
      }),
      where: jest.fn((field, op, value) => {
        // Create a new query with filtered docs
        const newQuery = { ...query };
        const allDocs = Array.from(mockData[collectionName]?.values() || []);
        newQuery._docs = allDocs.filter(doc => {
          if (op === '==') return doc[field] === value;
          if (op === '>') return doc[field] > value;
          if (op === '<') return doc[field] < value;
          return true;
        });
        return newQuery;
      }),
      add: jest.fn((data) => {
        const docId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        if (!mockData[collectionName]) mockData[collectionName] = new Map();
        mockData[collectionName].set(docId, { ...data, id: docId });
        return Promise.resolve(createMockDocRef(collectionName, docId));
      }),
      get: jest.fn(() => {
        const docs = Array.from(mockData[collectionName]?.values() || []);
        return Promise.resolve({
          empty: docs.length === 0,
          docs: docs.map(doc => ({
            id: doc.id,
            data: () => doc,
            exists: true,
          })),
        });
      }),
    };
  };

  return {
    db: {
      collection: jest.fn((name) => createMockCollectionRef(name)),
      runTransaction: jest.fn((callback) => {
        return callback({
          get: jest.fn((docRef) => docRef.get()),
          set: jest.fn((docRef, data) => docRef.set(data)),
          update: jest.fn((docRef, updates) => docRef.update(updates)),
          delete: jest.fn((docRef) => docRef.delete()),
        });
      }),
    },
    auth: {
      verifyIdToken: jest.fn(),
    },
    admin: {
      firestore: {
        FieldValue: {
          increment: jest.fn((value) => ({ _increment: value })),
        },
      },
    },
    // Expose mock data for tests
    _mockData: mockData,
  };
});
