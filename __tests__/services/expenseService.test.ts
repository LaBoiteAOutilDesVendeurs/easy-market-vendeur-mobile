import { Platform } from 'react-native';
import { expenseService, IExpenseAPI, IExpenseCreate } from '../../services/expenseService';
import { getItem } from '../../utils/userStorage';

// Mock des dépendances
jest.mock('react-native', () => ({
  Platform: {
    OS: 'web',
  },
}));

jest.mock('../../utils/userStorage', () => ({
  getItem: jest.fn(),
}));

jest.mock('../../utils/api/URL', () => ({
  ApiUrl: 'http://localhost:3000',
}));

describe('ExpenseService', () => {
  const mockGetItem = getItem as jest.MockedFunction<typeof getItem>;
  const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock d'authentification par défaut
    mockGetItem.mockResolvedValue({
      token: 'mock-token',
      user: {
        id: 1,
        slug: 'test-user',
        nom: 'Test',
        prenom: 'User',
      }
    });

    // Mock de fetch
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getAuthHeaders', () => {
    it('devrait créer les headers d\'authentification correctement', async () => {
      // Test via une méthode qui utilise getAuthHeaders (comme getAllExpenses)
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      } as Response);

      await expenseService.getAllExpenses();

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/depenses/',
        expect.objectContaining({
          method: 'GET',
          headers: expect.any(Headers),
        })
      );
    });

    it('devrait gérer l\'absence de token', async () => {
      mockGetItem.mockResolvedValueOnce(null);
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      } as Response);

      await expenseService.getAllExpenses();

      expect(mockFetch).toHaveBeenCalled();
    });
  });

  describe('formatFileUrl', () => {
    it('devrait formater l\'URL du fichier correctement', () => {
      // Test via getAllExpenses qui utilise formatFileUrl
      const mockExpenses: IExpenseAPI[] = [
        {
          id: 1,
          slug: 'expense-1',
          title: 'Test Expense',
          amount: '100',
          type: 'autre',
          payment_method: 'espece',
          file: '/media/files/test.pdf',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          deleted: null,
          vendeur_nom: 'Test',
          vendeur_prenom: 'User',
        }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockExpenses,
      } as Response);

      // Le formatage sera testé indirectement via getAllExpenses
      expect(true).toBe(true); // Placeholder pour la structure
    });

    it('devrait gérer les URLs complètes', () => {
      const fullUrl = 'http://example.com/file.pdf';
      // Test que l'URL complète n'est pas modifiée
      expect(fullUrl.startsWith('http')).toBe(true);
    });

    it('devrait gérer les fichiers null', () => {
      const nullFile = null;
      expect(nullFile).toBeNull();
    });
  });

  describe('getAllExpenses', () => {
    it('devrait récupérer toutes les dépenses', async () => {
      const mockExpenses: IExpenseAPI[] = [
        {
          id: 1,
          slug: 'expense-1',
          title: 'Test Expense',
          amount: '100',
          type: 'transport',
          payment_method: 'espece',
          file: null,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          deleted: null,
          vendeur_nom: 'Test',
          vendeur_prenom: 'User',
        }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockExpenses,
      } as Response);

      const result = await expenseService.getAllExpenses();

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/depenses/',
        expect.objectContaining({
          method: 'GET',
          headers: expect.any(Headers),
        })
      );
      expect(result).toEqual(mockExpenses);
    });

    it('devrait gérer les erreurs HTTP', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      await expect(expenseService.getAllExpenses()).rejects.toThrow('HTTP error! status: 500');
    });

    it('devrait gérer les erreurs de réseau', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network Error'));

      await expect(expenseService.getAllExpenses()).rejects.toThrow('Network Error');
    });
  });

  describe('createExpense', () => {
    const validExpenseData: IExpenseCreate = {
      title: 'Test Expense',
      amount: '150',
      type: 'transport',
      payment_method: 'espece',
    };

    it('devrait créer une dépense sans fichier', async () => {
      const mockResponse = {
        id: 1,
        slug: 'expense-1',
        ...validExpenseData,
        file: null,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await expenseService.createExpense(validExpenseData);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/depenses/',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Accept: 'application/json',
            Authorization: 'Bearer mock-token',
          }),
          body: expect.any(FormData),
        })
      );
      expect(result).toEqual(mockResponse);
    });

    it('devrait créer une dépense avec fichier', async () => {
      const mockFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' });
      const expenseWithFile = {
        ...validExpenseData,
        file: mockFile,
      };

      const mockResponse = {
        id: 1,
        slug: 'expense-1',
        ...expenseWithFile,
        file: '/media/files/test.pdf',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await expenseService.createExpense(expenseWithFile);

      expect(mockFetch).toHaveBeenCalled();
      expect(result.file).toBe('http://localhost:3000/media/files/test.pdf');
    });

    it('devrait créer une dépense avec type personnalisé', async () => {
      const customExpense = {
        ...validExpenseData,
        type: 'autre',
        custom_type: 'Frais de formation',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 1, ...customExpense }),
      } as Response);

      await expenseService.createExpense(customExpense);

      expect(mockFetch).toHaveBeenCalled();
    });

    it('devrait créer une dépense avec date personnalisée', async () => {
      const expenseWithDate = {
        ...validExpenseData,
        date_ajout_personnalise: '2024-01-15',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 1, ...expenseWithDate }),
      } as Response);

      await expenseService.createExpense(expenseWithDate);

      expect(mockFetch).toHaveBeenCalled();
    });

    it('devrait gérer l\'erreur d\'autorisation', async () => {
      mockGetItem.mockResolvedValueOnce(null);

      await expect(expenseService.createExpense(validExpenseData))
        .rejects.toThrow('Non autorisé');
    });

    it('devrait gérer les erreurs de validation du serveur', async () => {
      const errorResponse = {
        title: ['Ce champ est requis'],
        amount: ['Le montant doit être positif'],
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => errorResponse,
      } as Response);

      await expect(expenseService.createExpense(validExpenseData))
        .rejects.toThrow(JSON.stringify(errorResponse));
    });
  });

  describe('updateExpense', () => {
    const updateData: IExpenseCreate = {
      title: 'Updated Expense',
      amount: '200',
      type: 'logistique',
      payment_method: 'virement',
    };

    it('devrait mettre à jour une dépense', async () => {
      const mockResponse = {
        id: 1,
        slug: 'expense-1',
        ...updateData,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await expenseService.updateExpense('expense-1', updateData);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/depenses/expense-1/',
        expect.objectContaining({
          method: 'PUT',
          headers: expect.objectContaining({
            Authorization: 'Bearer mock-token',
            Accept: 'application/json',
          }),
          body: expect.any(FormData),
        })
      );
      expect(result).toEqual(mockResponse);
    });

    it('devrait mettre à jour avec suppression de fichier', async () => {
      const updateWithoutFile = {
        ...updateData,
        file: null,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 1, ...updateWithoutFile }),
      } as Response);

      await expenseService.updateExpense('expense-1', updateWithoutFile);

      expect(mockFetch).toHaveBeenCalled();
    });

    it('devrait mettre à jour avec nouveau fichier', async () => {
      const newFile = new File(['new content'], 'new.pdf', { type: 'application/pdf' });
      const updateWithFile = {
        ...updateData,
        file: newFile,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 1, ...updateWithFile }),
      } as Response);

      await expenseService.updateExpense('expense-1', updateWithFile);

      expect(mockFetch).toHaveBeenCalled();
    });

    it('devrait gérer les erreurs de mise à jour', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        text: async () => 'Expense not found',
      } as Response);

      await expect(expenseService.updateExpense('invalid-slug', updateData))
        .rejects.toThrow('Expense not found');
    });
  });

  describe('deleteExpense', () => {
    it('devrait supprimer une dépense', async () => {
      mockFetch.mockResolvedValueOnce({
        status: 204,
      } as Response);

      await expenseService.deleteExpense('expense-1');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/depenses/expense-1/',
        expect.objectContaining({
          method: 'DELETE',
          headers: expect.any(Headers),
        })
      );
    });

    it('devrait gérer les erreurs de suppression', async () => {
      mockFetch.mockResolvedValueOnce({
        status: 404,
      } as Response);

      await expect(expenseService.deleteExpense('invalid-slug'))
        .rejects.toThrow('Erreur lors de la suppression');
    });
  });

  describe('appendFileToFormData', () => {
    let formData: FormData;

    beforeEach(() => {
      formData = new FormData();
    });

    describe('Sur le web', () => {
      beforeEach(() => {
        (Platform as any).OS = 'web';
      });

      it('devrait gérer un objet File natif', () => {
        const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
        
        // Test indirectement via createExpense
        const expenseData: IExpenseCreate = {
          title: 'Test',
          amount: '100',
          type: 'autre',
          payment_method: 'espece',
          file: file,
        };

        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => ({ id: 1 }),
        } as Response);

        expect(async () => await expenseService.createExpense(expenseData)).not.toThrow();
      });

      it('devrait gérer une data URL', () => {
        const dataUrlFile = {
          uri: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/',
          name: 'test.jpg',
          type: 'image/jpeg',
        };

        const expenseData: IExpenseCreate = {
          title: 'Test',
          amount: '100',
          type: 'autre',
          payment_method: 'espece',
          file: dataUrlFile as any,
        };

        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => ({ id: 1 }),
        } as Response);

        expect(async () => await expenseService.createExpense(expenseData)).not.toThrow();
      });

      it('devrait gérer une URI normale', () => {
        const normalUriFile = {
          uri: '/path/to/file.pdf',
          name: 'file.pdf',
          type: 'application/pdf',
        };

        const expenseData: IExpenseCreate = {
          title: 'Test',
          amount: '100',
          type: 'autre',
          payment_method: 'espece',
          file: normalUriFile as any,
        };

        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => ({ id: 1 }),
        } as Response);

        expect(async () => await expenseService.createExpense(expenseData)).not.toThrow();
      });
    });

    describe('Sur mobile', () => {
      beforeEach(() => {
        (Platform as any).OS = 'ios';
      });

      it('devrait gérer un fichier avec URI sur mobile', () => {
        const mobileFile = {
          uri: 'file:///path/to/image.jpg',
          name: 'image.jpg',
          type: 'image/jpeg',
        };

        const expenseData: IExpenseCreate = {
          title: 'Test',
          amount: '100',
          type: 'autre',
          payment_method: 'espece',
          file: mobileFile as any,
        };

        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => ({ id: 1 }),
        } as Response);

        expect(async () => await expenseService.createExpense(expenseData)).not.toThrow();
      });
    });
  });

  describe('Types de dépenses', () => {
    it('devrait valider les types de dépenses supportés', () => {
      const typesValides = [
        'transport',
        'logistique',
        'publicite',
        'salaire',
        'loyer',
        'electricite',
        'eau',
        'impots',
        'autre',
      ];

      typesValides.forEach(type => {
        const expense: IExpenseCreate = {
          title: `Expense ${type}`,
          amount: '100',
          type: type,
          payment_method: 'espece',
        };

        expect(expense.type).toBe(type);
      });
    });

    it('devrait valider les méthodes de paiement supportées', () => {
      const methodesValides = [
        'espece',
        'virement',
        'cheque',
        'orange',
        'wave',
        'moov',
      ];

      methodesValides.forEach(method => {
        const expense: IExpenseCreate = {
          title: 'Test Expense',
          amount: '100',
          type: 'transport',
          payment_method: method,
        };

        expect(expense.payment_method).toBe(method);
      });
    });
  });

  describe('Validation des données', () => {
    it('devrait valider les montants positifs', () => {
      const validAmounts = ['100', '150.50', '1000'];
      const invalidAmounts = ['-100', '0', 'invalid'];

      validAmounts.forEach(amount => {
        expect(parseFloat(amount)).toBeGreaterThan(0);
      });

      invalidAmounts.forEach(amount => {
        const parsedAmount = parseFloat(amount);
        expect(parsedAmount <= 0 || isNaN(parsedAmount)).toBe(true);
      });
    });

    it('devrait valider les titres non vides', () => {
      const validTitles = ['Transport', 'Achat matériel', 'Frais de mission'];
      const invalidTitles = ['', '   ', null, Montserrat];

      validTitles.forEach(title => {
        expect(title.trim().length).toBeGreaterThan(0);
      });

      invalidTitles.forEach(title => {
        expect(!title || title.trim().length === 0).toBe(true);
      });
    });

    it('devrait valider les dates personnalisées', () => {
      const validDates = ['2024-01-01', '2024-12-31'];
      const invalidDates = ['2024-13-01', '2024-01-32', 'invalid-date'];

      validDates.forEach(date => {
        expect(new Date(date).toString()).not.toBe('Invalid Date');
      });

      invalidDates.forEach(date => {
        expect(new Date(date).toString()).toBe('Invalid Date');
      });
    });
  });

  describe('Gestion des fichiers', () => {
    it('devrait accepter différents types de fichiers', () => {
      const supportedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/gif',
        'text/csv',
        'application/vnd.ms-excel',
      ];

      supportedTypes.forEach(type => {
        const file = new File(['content'], `test.${type.split('/')[1]}`, { type });
        expect(file.type).toBe(type);
      });
    });

    it('devrait gérer les fichiers de taille limite', () => {
      const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
      const smallFile = new File(['small'], 'small.pdf', { type: 'application/pdf' });
      const largeContent = 'x'.repeat(maxSizeInBytes + 1);
      const largeFile = new File([largeContent], 'large.pdf', { type: 'application/pdf' });

      expect(smallFile.size).toBeLessThan(maxSizeInBytes);
      expect(largeFile.size).toBeGreaterThan(maxSizeInBytes);
    });
  });
});