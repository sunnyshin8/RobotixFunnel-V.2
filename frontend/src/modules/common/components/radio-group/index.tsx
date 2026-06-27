import React, { createContext, useContext, ReactNode } from 'react'

interface RadioGroupContextType {
  value: string
  onChange: (value: string) => void
}

const RadioGroupContext = createContext<RadioGroupContextType | undefined>(undefined)

interface RadioGroupProps {
  value: string
  onChange: (value: string) => void
  children: ReactNode
}

export const RadioGroup = ({ value, onChange, children }: RadioGroupProps) => {
  return (
    <RadioGroupContext.Provider value={{ value, onChange }}>
      {children}
    </RadioGroupContext.Provider>
  )
}

interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'children'> {
  value: string
  children?: ReactNode | ((props: { checked: boolean }) => ReactNode)
  className?: string
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ value, children, className, ...props }, ref) => {
    const context = useContext(RadioGroupContext)

    if (!context) {
      console.warn('Radio must be used inside a RadioGroup')
      return null
    }

    const { value: groupValue, onChange } = context
    const isChecked = groupValue === value

    const handleChange = () => {
      onChange(value)
    }

    if (children && typeof children === 'function') {
      return (
        <label className="cursor-pointer">
          <input
            ref={ref}
            type="radio"
            value={value}
            checked={isChecked}
            onChange={handleChange}
            className="hidden"
            {...props}
          />
          {children({ checked: isChecked })}
        </label>
      )
    }

    return (
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          ref={ref}
          type="radio"
          value={value}
          checked={isChecked}
          onChange={handleChange}
          className={className}
          {...props}
        />
        {props.title && <span className="text-sm">{props.title}</span>}
      </label>
    )
  }
)

Radio.displayName = 'Radio'
