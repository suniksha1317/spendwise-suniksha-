def get_unique_categories(categories):
    unique_categories = set(categories)
    sorted_categories = sorted(unique_categories)
    return sorted_categories
categories = ["Food","Travel","Bevarages","Bills","Travel","Food"]
res = get_unique_categories(categories)
print(res)