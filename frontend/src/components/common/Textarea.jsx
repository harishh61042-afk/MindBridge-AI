import { forwardRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

const Textarea = forwardRef(({
  label,
  error,
  helperText,
  className = '',
  minRows = 3,
  maxRows = 10,
  loading = false,
  ...props
}, ref) => {
  const [rows, setRows] = useState(minRows);

  const handleInput = (e) => {
    const textarea = e.target;
    const newRows = Math.min(
      Math.max(Math.ceil(textarea.value.split('\n').length), minRows),
      maxRows
    );
    setRows(newRows);

    if (props.onInput) {
      props.onInput(e);
    }
  };

  const textareaClasses = `
    w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
    resize-none
    ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600'}
    ${className}
    dark:bg-gray-700 dark:text-white
  `;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={props.id} className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">
          {label}
        </label>
      )}
      <div className="relative">
        <textarea
          ref={ref}
          rows={rows}
          className={textareaClasses}
          onInput={handleInput}
          {...props}
        />
        {loading && (
          <div className="absolute right-3 top-3">
            <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{helperText}</p>
      )}
    </div>
  );
});

Textarea.displayName = 'Textarea';

export default Textarea;
