// Utility function to convert CSS properties to Tailwind classes
export const cssToTailwind = (cssString: string): string => {
  // This is a simplified converter for common CSS properties used in loaders
  let tailwindClasses: string[] = [];

  // Width conversions
  const widthMatch = cssString.match(/width:\s*([^;]+);/);
  if (widthMatch) {
    const widthValue = widthMatch[1].trim();
    if (widthValue === '48px') tailwindClasses.push('w-12');
    else if (widthValue === '36px') tailwindClasses.push('w-9');
    else if (widthValue === '40px') tailwindClasses.push('w-10');
    else if (widthValue === '32px') tailwindClasses.push('w-8');
    else if (widthValue === '24px') tailwindClasses.push('w-6');
    else if (widthValue === '12px') tailwindClasses.push('w-3');
    else if (widthValue === '6px') tailwindClasses.push('w-1.5');
    else if (widthValue === '8px') tailwindClasses.push('w-2');
    else if (widthValue === '10px') tailwindClasses.push('w-2.5');
    else if (widthValue === '100%') tailwindClasses.push('w-full');
    else if (widthValue === '60px') tailwindClasses.push('w-15');
    else if (widthValue === '100px') tailwindClasses.push('w-25');
    else {
      // For other pixel values, try to match closest Tailwind spacing
      const pxValue = parseInt(widthValue);
      if (!isNaN(pxValue)) {
        tailwindClasses.push(`w-[${widthValue}]`);
      }
    }
  }

  // Height conversions
  const heightMatch = cssString.match(/height:\s*([^;]+);/);
  if (heightMatch) {
    const heightValue = heightMatch[1].trim();
    if (heightValue === '48px') tailwindClasses.push('h-12');
    else if (heightValue === '36px') tailwindClasses.push('h-9');
    else if (heightValue === '40px') tailwindClasses.push('h-10');
    else if (heightValue === '32px') tailwindClasses.push('h-8');
    else if (heightValue === '24px') tailwindClasses.push('h-6');
    else if (heightValue === '12px') tailwindClasses.push('h-3');
    else if (heightValue === '6px') tailwindClasses.push('h-1.5');
    else if (heightValue === '8px') tailwindClasses.push('h-2');
    else if (heightValue === '10px') tailwindClasses.push('h-2.5');
    else if (heightValue === '100%') tailwindClasses.push('h-full');
    else if (heightValue === '60px') tailwindClasses.push('h-15');
    else if (heightValue === '30px') tailwindClasses.push('h-7.5');
    else {
      // For other pixel values, try to match closest Tailwind spacing
      const pxValue = parseInt(heightValue);
      if (!isNaN(pxValue)) {
        tailwindClasses.push(`h-[${heightValue}]`);
      }
    }
  }

  // Border radius conversions
  const borderRadiusMatch = cssString.match(/border-radius:\s*([^;]+);/);
  if (borderRadiusMatch) {
    const borderRadiusValue = borderRadiusMatch[1].trim();
    if (borderRadiusValue === '50%') tailwindClasses.push('rounded-full');
    else if (borderRadiusValue === '8px') tailwindClasses.push('rounded-lg');
    else if (borderRadiusValue === '4px') tailwindClasses.push('rounded');
    else if (borderRadiusValue === '2px') tailwindClasses.push('rounded-sm');
  }

  // Background conversions
  const backgroundMatch = cssString.match(/background:\s*([^;]+)/);
  if (backgroundMatch) {
    const backgroundColor = backgroundMatch[1].trim();
    if (backgroundColor.includes('#fff') || backgroundColor.includes('white')) {
      tailwindClasses.push('bg-white');
    } else if (backgroundColor.includes('#000') || backgroundColor.includes('black')) {
      tailwindClasses.push('bg-black');
    } else if (backgroundColor.includes('#1a1a1a')) {
      tailwindClasses.push('bg-gray-800');
    }
  }

  // Border conversions
  const borderMatch = cssString.match(/border:\s*([^;]+)/);
  if (borderMatch) {
    const borderValue = borderMatch[1].trim();
    if (borderValue.includes('4px solid #1a1a1a')) {
      tailwindClasses.push('border-4', 'border-gray-800');
    } else if (borderValue.includes('4px solid #fff')) {
      tailwindClasses.push('border-4', 'border-white');
    } else if (borderValue.includes('4px solid transparent')) {
      tailwindClasses.push('border-4', 'border-transparent');
    } else if (borderValue.includes('4px dotted #fff')) {
      tailwindClasses.push('border-4', 'border-white', 'border-dotted');
    } else if (borderValue.includes('4px dashed #fff')) {
      tailwindClasses.push('border-4', 'border-white', 'border-dashed');
    } else if (borderValue.includes('2px solid #1a1a1a')) {
      tailwindClasses.push('border-2', 'border-gray-800');
    } else if (borderValue.includes('2px solid #fff')) {
      tailwindClasses.push('border-2', 'border-white');
    } else if (borderValue.includes('3px solid #1a1a1a')) {
      tailwindClasses.push('border-2', 'border-gray-800');
    } else if (borderValue.includes('3px solid #fff')) {
      tailwindClasses.push('border-2', 'border-white');
    }
  }

  // Animation conversions (simplified)
  if (cssString.includes('animation:') || cssString.includes('@keyframes')) {
    // Add common animation classes - these are typically custom animations
    // In a real implementation, you'd need to define these in your CSS
    tailwindClasses.push('animate-spin'); // placeholder for spin animations
  }

  // Position conversions
  const positionMatch = cssString.match(/position:\s*([^;]+);/);
  if (positionMatch) {
    const positionValue = positionMatch[1].trim();
    if (positionValue === 'relative') tailwindClasses.push('relative');
    else if (positionValue === 'absolute') tailwindClasses.push('absolute');
  }

  // Display conversions
  const displayMatch = cssString.match(/display:\s*([^;]+);/);
  if (displayMatch) {
    const displayValue = displayMatch[1].trim();
    if (displayValue === 'flex') tailwindClasses.push('flex');
  }

  // Gap conversions
  const gapMatch = cssString.match(/gap:\s*([^;]+);/);
  if (gapMatch) {
    const gapValue = gapMatch[1].trim();
    if (gapValue === '6px') tailwindClasses.push('gap-1.5');
    else if (gapValue === '4px') tailwindClasses.push('gap-1');
    else if (gapValue === '8px') tailwindClasses.push('gap-2');
    else if (gapValue === '3px') tailwindClasses.push('gap-0.5');
  }

  // Align items conversions
  const alignItemsMatch = cssString.match(/align-items:\s*([^;]+);/);
  if (alignItemsMatch) {
    const alignItemsValue = alignItemsMatch[1].trim();
    if (alignItemsValue === 'center') tailwindClasses.push('items-center');
  }

  // Justify content conversions
  const justifyContentMatch = cssString.match(/justify-content:\s*([^;]+);/);
  if (justifyContentMatch) {
    const justifyContentValue = justifyContentMatch[1].trim();
    if (justifyContentValue === 'center') tailwindClasses.push('justify-center');
  }

  // Flex direction conversions
  const flexDirectionMatch = cssString.match(/flex-direction:\s*([^;]+);/);
  if (flexDirectionMatch) {
    const flexDirectionValue = flexDirectionMatch[1].trim();
    if (flexDirectionValue === 'column') tailwindClasses.push('flex-col');
  }

  return tailwindClasses.join(' ');
};

// Function to convert CSS animations to Tailwind-compatible versions
export const getAnimationClass = (cssString: string): string => {
  // Check for common animation patterns and return appropriate Tailwind animation class
  if (cssString.includes('rotate(360deg)')) return 'animate-spin';
  if (cssString.includes('linear infinite')) return 'animate-pulse'; // Simplified mapping
  if (cssString.includes('bounce')) return 'animate-bounce';
  
  // Return a generic animation class for custom animations
  return 'custom-animation'; // This would need to be defined in CSS
};