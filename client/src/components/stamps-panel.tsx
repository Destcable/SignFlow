interface StampsPanelProps {
  onStampSelect: (stampType: string) => void;
  selectedStamp: string | null;
}

const stampTypes = [
  { id: 'date', icon: 'fas fa-calendar', name: 'Дата', color: 'text-indigo-500' },
  { id: 'approved', icon: 'fas fa-check-circle', name: 'Утверждено', color: 'text-green-500' },
  { id: 'pending', icon: 'fas fa-clock', name: 'На рассмотрении', color: 'text-orange-500' },
  { id: 'rejected', icon: 'fas fa-times-circle', name: 'Отклонено', color: 'text-red-500' },
];

export default function StampsPanel({ onStampSelect, selectedStamp }: StampsPanelProps) {
  return (
    <div className="p-4">
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Доступные штампы</h3>
        
        <div className="grid grid-cols-2 gap-3">
          {stampTypes.map((stamp) => (
            <div
              key={stamp.id}
              className={`bg-gray-50 border border-gray-200 rounded-lg p-3 hover:border-indigo-300 cursor-pointer transition-all duration-200 text-center ${
                selectedStamp === stamp.id ? 'border-indigo-500 bg-indigo-100' : ''
              }`}
              onClick={() => onStampSelect(stamp.id)}
              data-testid={`stamp-${stamp.id}`}
            >
              <i className={`${stamp.icon} ${stamp.color} text-lg mb-2 block`}></i>
              <div className="text-xs font-medium">{stamp.name}</div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="text-sm text-blue-800 mb-2">
            <i className="fas fa-lightbulb mr-1"></i>
            Совет
          </div>
          <div className="text-xs text-blue-700">
            Выберите штамп и кликните на документе в том месте, где хотите его разместить
          </div>
        </div>
      </div>
    </div>
  );
}
