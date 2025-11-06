from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Category, Item
import json

def task_view(request):
    """Main page that loads all categories"""
    categories = Category.objects.filter(user=request.user).values('id', 'name', 'type')
    return render(request, 'task.html', {'categories': list(categories)})

@csrf_exempt
def create_category(request):
    """Create Task or Routine menu"""
    if request.method == "POST":
        data = json.loads(request.body)
        name = data.get("name")
        type_ = data.get("type")

        category = Category.objects.create(user=request.user, name=name, type=type_)
        return JsonResponse({
            "id": category.id,
            "name": category.name,
            "type": category.type,
        })
    return JsonResponse({"error": "Invalid method"}, status=400)

@csrf_exempt
def add_item(request):
    """Add a new Task or Routine item"""
    if request.method == "POST":
        data = json.loads(request.body)
        category_id = data.get("category_id")
        title = data.get("title")
        description = data.get("description", "")
        due_date = data.get("due_date")
        time_str = data.get("time")

        category = get_object_or_404(Category, id=category_id, user=request.user)

        item = Item.objects.create(
            category=category,
            title=title,
            description=description,
            due_date=due_date if due_date else None,
            time=datetime.strptime(time_str, "%H:%M").time() if time_str else None,
        )

        return JsonResponse({
            "id": item.id,
            "title": item.title,
            "status": item.status,
            "due_date": str(item.due_date) if item.due_date else None,
            "time": str(item.time) if item.time else None,
        })
    return JsonResponse({"error": "Invalid method"}, status=400)
    
@csrf_exempt
def toggle_item_status(request, item_id):
    """Toggle item active/completed"""
    item = get_object_or_404(Item, id=item_id, category__user=request.user)
    if request.method == "POST":
        if item.status == "active":
            item.status = "completed"
            item.completed_at = datetime.now()
        else:
            item.status = "active"
            item.completed_at = None
        item.save()
        return JsonResponse({"id": item.id, "status": item.status})
    return JsonResponse({"error": "Invalid method"}, status=400)


@csrf_exempt
def delete_item(request, item_id):
    """Delete an item"""
    item = get_object_or_404(Item, id=item_id, category__user=request.user)
    if request.method == "DELETE":
        item.delete()
        return JsonResponse({"status": "deleted"})
    return JsonResponse({"error": "Invalid method"}, status=400)


def get_items(request, category_id):
    """Get all items for a specific category"""
    category = get_object_or_404(Category, id=category_id, user=request.user)
    items = category.items.all().values(
        "id", "title", "status", "due_date", "time"
    )
    return JsonResponse(list(items), safe=False)
